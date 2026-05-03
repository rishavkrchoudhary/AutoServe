'use strict';

angular.module('autoserveApp')

.controller('AuthController', ['$scope', '$rootScope', '$location', 'AuthService', 'GarageService',
    function($scope, $rootScope, $location, AuthService, GarageService) {

        if (AuthService.isLoggedIn()) {
            if (AuthService.isAdmin())    $location.path('/admin/dashboard');
            else if (AuthService.isSupplier()) $location.path('/garage/my');
            else $location.path('/garages');
            return;
        }

        $scope.loginData    = {};
        $scope.registerData = { role: 'CUSTOMER' };
        $scope.loading = false;
        $scope.error   = null;

       
        $scope.login = function() {
            if ($scope.loginForm.$invalid) return;
            $scope.loading = true;
            $scope.error   = null;

            AuthService.login({
                username: $scope.loginData.username,
                password: $scope.loginData.password
            })
            .then(function() {
                $rootScope.currentUser = AuthService.getUser();
                $rootScope.showAlert('Welcome back, ' + ($rootScope.currentUser.fullName || $rootScope.currentUser.username) + '!', 'success');
                if (AuthService.isAdmin())         $location.path('/admin/dashboard');
                else if (AuthService.isSupplier()) $location.path('/garage/my');
                else                               $location.path('/garages');
            })
            .catch(function(err) {
                $scope.error = (err.data && (err.data.error || err.data.message)) || 'Login failed. Check your credentials.';
            })
            .finally(function() { $scope.loading = false; });
        };

        // ── Register ───────────────────────────────────────────────────
        $scope.register = function() {
            if ($scope.registerForm.$invalid) return;
            if ($scope.registerData.password !== $scope.registerData.confirmPassword) {
                $scope.error = 'Passwords do not match.';
                return;
            }
            $scope.loading = true;
            $scope.error   = null;

            var payload = {
                username:     $scope.registerData.username,
                password:     $scope.registerData.password,
                firstName:    $scope.registerData.firstName,
                lastName:     $scope.registerData.lastName,
                mobileNumber: $scope.registerData.mobileNumber,
                role:         $scope.registerData.role
            };

            // Customer-specific fields
            if ($scope.registerData.role === 'CUSTOMER') {
                payload.vehicleNumber = $scope.registerData.vehicleNumber;
                payload.vehicleMake   = $scope.registerData.vehicleMake;
                payload.vehicleModel  = $scope.registerData.vehicleModel;
                payload.vehicleYear   = $scope.registerData.vehicleYear;
                payload.fuelType      = $scope.registerData.fuelType;
            }

            // Supplier-specific fields
            if ($scope.registerData.role === 'SUPPLIER') {
                payload.garageName = $scope.registerData.garageName;
                payload.garageAddress = $scope.registerData.garageLocation;
                payload.specializations = $scope.registerData.garageSpecialization;
            }

            var supplierGarage = null;
            if ($scope.registerData.role === 'SUPPLIER') {
                supplierGarage = {
                    garageName: payload.garageName,
                    garageAddress: payload.garageAddress,
                    specializations: payload.specializations || null,
                    certifications: $scope.registerData.certifications || null,
                    experienceYears: $scope.registerData.experienceYears || null
                };
            }

            AuthService.register(payload)
            .then(function() {
                $rootScope.currentUser = AuthService.getUser();

                // Frontend fallback: ensure supplier garage exists right after registration.
                if (AuthService.isSupplier() && supplierGarage && $rootScope.currentUser && $rootScope.currentUser.userId) {
                    var request = angular.extend({}, supplierGarage, {
                        mechanicId: $rootScope.currentUser.userId,
                        mechanicName: ($rootScope.currentUser.fullName || $rootScope.currentUser.username || '').trim()
                    });
                    return GarageService.registerGarageProfile(request)
                    .catch(function(err) {
                        var msg = ((err.data && err.data.error) || '').toLowerCase();
                        if (msg.indexOf('already exists') !== -1) return;
                        throw err;
                    });
                }
            })
            .then(function() {
                $rootScope.showAlert('Welcome, ' + ($rootScope.currentUser.fullName || $rootScope.currentUser.username) + '! Account created successfully.', 'success');
                if (AuthService.isSupplier()) $location.path('/garage/my');
                else                          $location.path('/garages');
            })
            .catch(function(err) {
                $scope.error = (err.data && (err.data.error || err.data.message)) || 'Registration failed. Please try again.';
            })
            .finally(function() { $scope.loading = false; });
        };
    }
]);
