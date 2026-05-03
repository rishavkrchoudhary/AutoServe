'use strict';

angular.module('autoserveApp')

.controller('AdminController', ['$scope', '$rootScope', '$location',
    'AdminService', 'BookingService', 'GarageService', 'PaymentService',
    function($scope, $rootScope, $location, AdminService, BookingService, GarageService, PaymentService) {

        $scope.loading = false;
        var path = $location.path();

       
        if (path === '/admin/dashboard') {
            $scope.stats    = { customers: 0, mechanics: 0, garages: 0, bookings: 0 };
            $scope.bookings = [];
            $scope.loading  = true;

            // Parallel stats calls
            AdminService.getAllCustomers().then(function(r) { $scope.stats.customers = r.data.length; });
            AdminService.getAllMechanics().then(function(r) { $scope.stats.mechanics = r.data.length; });
            GarageService.getAllGaragesAdmin().then(function(r)  { $scope.stats.garages   = r.data.length; })
            .finally(function() { $scope.loading = false; });

            // Recent bookings
            BookingService.getAllBookings()
            .then(function(res) {
                $scope.bookings = res.data.slice(0, 8);
                $scope.stats.bookings = res.data.length;
            })
            .catch(angular.noop)
            .finally(function() { $scope.loading = false; });
        }

        // ── Customers ──────────────────────────────────────────────────
        if (path === '/admin/customers') {
            $scope.customers = [];
            $scope.loading   = true;
            AdminService.getAllCustomers()
            .then(function(res) { $scope.customers = res.data; })
            .catch(function() { $rootScope.showAlert('Could not load customers.', 'danger'); })
            .finally(function() { $scope.loading = false; });
        }

        // ── Mechanics ──────────────────────────────────────────────────
        if (path === '/admin/mechanics') {
            $scope.mechanics = [];
            $scope.loading   = true;
            AdminService.getAllMechanics()
            .then(function(res) { $scope.mechanics = res.data; })
            .catch(function() { $rootScope.showAlert('Could not load mechanics.', 'danger'); })
            .finally(function() { $scope.loading = false; });

            $scope.verifyMechanic = function(m) {
                AdminService.verifyMechanic(m.id)
                .then(function() {
                    m.verified = true;
                    $rootScope.showAlert(m.username + ' verified!', 'success');
                })
                .catch(function() { $rootScope.showAlert('Verification failed.', 'danger'); });
            };
        }

        // ── Admin management ───────────────────────────────────────────
        if (path === '/admin/admins') {
            $scope.admins       = [];
            $scope.loading      = true;
            $scope.newAdmin     = {};
            $scope.createError  = null;
            $scope.showCreateForm = false;

            AdminService.getAllAdmins()
            .then(function(res) { $scope.admins = res.data; })
            .catch(function() { $rootScope.showAlert('Could not load admins.', 'danger'); })
            .finally(function() { $scope.loading = false; });

            $scope.createAdmin = function() {
                $scope.createError = null;
                AdminService.createAdmin($scope.newAdmin)
                .then(function(res) {
                    $scope.admins.push(res.data);
                    $scope.newAdmin = {};
                    $scope.showCreateForm = false;
                    $rootScope.showAlert('Admin created successfully.', 'success');
                })
                .catch(function(err) {
                    $scope.createError = (err.data && err.data.error) || 'Failed to create admin.';
                });
            };
        }

        // ── Garages ────────────────────────────────────────────────────
        if (path === '/admin/garages') {
            $scope.garages = [];
            $scope.loading = true;
            GarageService.getAllGaragesAdmin()
            .then(function(res) { $scope.garages = res.data; })
            .catch(function() { $rootScope.showAlert('Could not load garages.', 'danger'); })
            .finally(function() { $scope.loading = false; });

            $scope.activateGarage = function(g) {
                GarageService.activateGarageByMechanic(g.mechanicId)
                .then(function() {
                    g.active = true;
                    $rootScope.showAlert(g.garageName + ' activated.', 'success');
                })
                .catch(function() { $rootScope.showAlert('Could not activate garage.', 'danger'); });
            };

            $scope.deactivateGarage = function(g) {
                GarageService.deactivateGarageByMechanic(g.mechanicId)
                .then(function() {
                    g.active = false;
                    $rootScope.showAlert(g.garageName + ' deactivated.', 'success');
                })
                .catch(function() { $rootScope.showAlert('Could not deactivate garage.', 'danger'); });
            };
        }

        // ── All Bookings ───────────────────────────────────────────────
        if (path === '/admin/bookings') {
            $scope.bookings        = [];
            $scope.loading         = true;
            $scope.selectedBooking = null;
            $scope.showDetail      = false;

            BookingService.getAllBookings()
            .then(function(res) { $scope.bookings = res.data; })
            .catch(function() { $rootScope.showAlert('Could not load bookings.', 'danger'); })
            .finally(function() { $scope.loading = false; });

            $scope.viewDetail = function(b) {
                $scope.selectedBooking = b;
                $scope.showDetail      = true;
            };

            $scope.closeDetail = function() {
                $scope.showDetail      = false;
                $scope.selectedBooking = null;
            };

            $scope.statusClass = function(status) {
                var map = {
                    'PENDING':     'status-pending',
                    'CONFIRMED':   'status-confirmed',
                    'IN_PROGRESS': 'status-inprogress',
                    'COMPLETED':   'status-completed',
                    'CANCELLED':   'status-cancelled'
                };
                return map[status] || '';
            };
        }
    }
]);
