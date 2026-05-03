'use strict';

angular.module('autoserveApp')

.controller('GarageController', ['$scope', '$rootScope', '$location', '$routeParams',
    'GarageService', 'BookingService', 'AuthService',
    function($scope, $rootScope, $location, $routeParams, GarageService, BookingService, AuthService) {

        $scope.loading = false;
        $scope.garages = [];
        $scope.filteredGarages = [];
        $scope.selectedGarage = null;
        $scope.searchQuery = '';
        $scope.filterSpec = '';
        $scope.specializations = ['GENERAL', 'ELECTRICAL', 'BODY_WORK', 'TYRE', 'AC_SERVICE', 'OIL_CHANGE', 'TRANSMISSION'];

        function asLowerText(value) {
            if (value === null || value === undefined) return '';
            if (Array.isArray(value)) return value.join(',').toLowerCase();
            return String(value).toLowerCase();
        }

        function normalizeGarage(g) {
            if (!g) return g;
            g.services = Array.isArray(g.services) ? g.services : [];
            if (g.specializations === null || g.specializations === undefined) {
                g.specializations = '';
            }
            return g;
        }

        function pad2(n) {
            return n < 10 ? ('0' + n) : String(n);
        }

        function toApiDate(value) {
            if (!value) return '';
            if (value instanceof Date) {
                return value.getFullYear() + '-' + pad2(value.getMonth() + 1) + '-' + pad2(value.getDate());
            }
            var s = String(value);
            if (s.indexOf('T') !== -1) return s.split('T')[0];
            return s;
        }

        function toApiTime(value) {
            if (!value) return '';
            if (value instanceof Date) {
                return pad2(value.getHours()) + ':' + pad2(value.getMinutes());
            }
            var s = String(value);
            if (s.indexOf('T') !== -1) {
                var d = new Date(s);
                if (!isNaN(d.getTime())) {
                    return pad2(d.getHours()) + ':' + pad2(d.getMinutes());
                }
            }
            return s.length >= 5 ? s.substring(0, 5) : s;
        }

        // Garage list (public)
        if ($location.path() === '/garages') {
            $scope.loading = true;
            GarageService.getAllGarages()
            .then(function(res) {
                $scope.garages = (res.data || []).map(normalizeGarage);
                $scope.filteredGarages = $scope.garages;
            })
            .catch(function() { $rootScope.showAlert('Could not load garages.', 'danger'); })
            .finally(function() { $scope.loading = false; });

            $scope.applySearch = function() {
                var q = asLowerText($scope.searchQuery);
                var s = $scope.filterSpec;
                $scope.filteredGarages = $scope.garages.filter(function(g) {
                    var matchQ = !q ||
                        asLowerText(g.garageName).includes(q) ||
                        asLowerText(g.garageAddress).includes(q);
                    var matchS = !s || asLowerText(g.specializations).includes(asLowerText(s));
                    return matchQ && matchS;
                });
            };

            $scope.clearFilters = function() {
                $scope.searchQuery = '';
                $scope.filterSpec = '';
                $scope.filteredGarages = $scope.garages;
            };

            $scope.viewGarage = function(id) {
                $location.path('/garages/' + id);
            };
        }

        if ($routeParams.id) {
            $scope.loading = true;
            $scope.garage = null;
            $scope.bookingForm = { serviceOfferingId: null, scheduledDate: '', scheduledTime: '', problemDescription: '' };
            $scope.bookingError = null;
            $scope.bookingSuccess = false;
            $scope.bookingLoading = false;
            $scope.selectedService = null;

            GarageService.getGarageById($routeParams.id)
            .then(function(res) { $scope.garage = normalizeGarage(res.data); })
            .catch(function() { $rootScope.showAlert('Garage not found.', 'danger'); $location.path('/garages'); })
            .finally(function() { $scope.loading = false; });

            $scope.selectService = function(svc) {
                $scope.selectedService = svc;
                $scope.bookingForm.serviceOfferingId = svc.id;
            };

            $scope.createBooking = function() {
                if (!AuthService.isLoggedIn()) { $location.path('/login'); return; }
                if (!AuthService.isCustomer()) {
                    $rootScope.showAlert('Only customers can book a service.', 'warning');
                    return;
                }
                if (!$scope.bookingForm.serviceOfferingId) {
                    $scope.bookingError = 'Please select a service first.';
                    return;
                }
                $scope.bookingLoading = true;
                $scope.bookingError = null;

                var user = AuthService.getUser();
                var scheduledDate = toApiDate($scope.bookingForm.scheduledDate);
                var scheduledTime = toApiTime($scope.bookingForm.scheduledTime);

                if (!scheduledDate || !scheduledTime) {
                    $scope.bookingError = 'Please choose a valid date and time.';
                    $scope.bookingLoading = false;
                    return;
                }

                BookingService.createBooking({
                    garageId: parseInt($routeParams.id, 10),
                    serviceOfferingId: parseInt($scope.bookingForm.serviceOfferingId, 10),
                    scheduledDate: scheduledDate,
                    scheduledTime: scheduledTime,
                    problemDescription: $scope.bookingForm.problemDescription,
                    vehicleNumber: user && user.vehicleNumber ? user.vehicleNumber : '',
                    vehicleMake: user && user.vehicleMake ? user.vehicleMake : '',
                    vehicleModel: user && user.vehicleModel ? user.vehicleModel : ''
                })
                .then(function() {
                    $scope.bookingSuccess = true;
                    $scope.bookingForm = { serviceOfferingId: null, scheduledDate: '', scheduledTime: '', problemDescription: '' };
                    $scope.selectedService = null;
                    $rootScope.showAlert('Booking created! Check My Bookings for status.', 'success');
                })
                .catch(function(err) {
                    $scope.bookingError = (err.data && (err.data.error || err.data.message)) || 'Booking failed.';
                })
                .finally(function() { $scope.bookingLoading = false; });
            };
        }

        // Supplier: My Garage
        if ($location.path() === '/garage/my') {
            $scope.loading = true;
            $scope.myGarage = null;
            $scope.newService = { serviceName: '', serviceType: 'MAINTENANCE', description: '', basePrice: null, estimatedDurationHours: null };
            $scope.addServiceError = null;

            GarageService.getMyGarage()
            .then(function(res) { $scope.myGarage = normalizeGarage(res.data); })
            .catch(function() { $rootScope.showAlert('Could not load your garage profile.', 'danger'); })
            .finally(function() { $scope.loading = false; });

            $scope.addService = function() {
                $scope.addServiceError = null;
                GarageService.addService($scope.newService)
                .then(function(res) {
                    $scope.myGarage.services = Array.isArray($scope.myGarage.services) ? $scope.myGarage.services : [];
                    $scope.myGarage.services.push(res.data);
                    $scope.newService = { serviceName: '', serviceType: 'MAINTENANCE', description: '', basePrice: null, estimatedDurationHours: null };
                    $rootScope.showAlert('Service added!', 'success');
                })
                .catch(function(err) {
                    $scope.addServiceError = (err.data && err.data.error) || 'Could not add service.';
                });
            };

            $scope.removeService = function(svc) {
                if (!confirm('Remove "' + (svc.serviceName || 'this service') + '"?')) return;
                GarageService.removeService(svc.id)
                .then(function() {
                    $scope.myGarage.services = $scope.myGarage.services.filter(function(s) {
                        return s.id !== svc.id;
                    });
                    $rootScope.showAlert('Service removed.', 'success');
                })
                .catch(function() { $rootScope.showAlert('Could not remove service.', 'danger'); });
            };
        }
    }
]);

