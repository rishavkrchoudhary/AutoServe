'use strict';

angular.module('autoserveApp', ['ngRoute'])

.config(['$routeProvider', '$httpProvider',
    function($routeProvider, $httpProvider) {

        
        var requireLogin = ['AuthService', '$location', function(AuthService, $location) {
            if (!AuthService.isLoggedIn()) { $location.path('/login'); }
        }];

        var requireAdmin = ['AuthService', '$location', function(AuthService, $location) {
            if (!AuthService.isLoggedIn()) { $location.path('/login'); return; }
            if (!AuthService.isAdmin())    { $location.path('/garages'); }
        }];

        var requireCustomer = ['AuthService', '$location', function(AuthService, $location) {
            if (!AuthService.isLoggedIn()) { $location.path('/login'); return; }
            if (!AuthService.isCustomer()) { $location.path('/garages'); }
        }];

        var requireSupplier = ['AuthService', '$location', function(AuthService, $location) {
            if (!AuthService.isLoggedIn()) { $location.path('/login'); return; }
            if (!AuthService.isSupplier()) { $location.path('/garages'); }
        }];


        $routeProvider
            .when('/', { redirectTo: '/garages' })

            // Public / auth
            .when('/login',    { templateUrl: 'views/login.html',    controller: 'AuthController' })
            .when('/register', { templateUrl: 'views/register.html', controller: 'AuthController' })

            // Public - garages
            .when('/garages',     { templateUrl: 'views/garages.html',      controller: 'GarageController' })
            .when('/garages/:id', { templateUrl: 'views/garage-detail.html', controller: 'GarageController' })

            // Customer routes
            .when('/bookings/my', {
                templateUrl: 'views/my-bookings.html',
                controller: 'BookingController',
                resolve: { auth: requireCustomer }
            })
            .when('/payments/my', {
                templateUrl: 'views/my-payments.html',
                controller: 'PaymentController',
                resolve: { auth: requireCustomer }
            })

            // Supplier routes
            .when('/garage/my', {
                templateUrl: 'views/my-garage.html',
                controller: 'GarageController',
                resolve: { auth: requireSupplier }
            })
            .when('/bookings/incoming', {
                templateUrl: 'views/incoming-bookings.html',
                controller: 'BookingController',
                resolve: { auth: requireSupplier }
            })

            // Admin routes
            .when('/admin/dashboard', {
                templateUrl: 'views/admin-dashboard.html',
                controller: 'AdminController',
                resolve: { auth: requireAdmin }
            })
            .when('/admin/customers', {
                templateUrl: 'views/admin-customers.html',
                controller: 'AdminController',
                resolve: { auth: requireAdmin }
            })
            .when('/admin/mechanics', {
                templateUrl: 'views/admin-mechanics.html',
                controller: 'AdminController',
                resolve: { auth: requireAdmin }
            })
            .when('/admin/admins', {
                templateUrl: 'views/admin-management.html',
                controller: 'AdminController',
                resolve: { auth: requireAdmin }
            })
            .when('/admin/garages', {
                templateUrl: 'views/admin-garages.html',
                controller: 'AdminController',
                resolve: { auth: requireAdmin }
            })
            .when('/admin/bookings', {
                templateUrl: 'views/admin-bookings.html',
                controller: 'AdminController',
                resolve: { auth: requireAdmin }
            })

            .otherwise({ redirectTo: '/garages' });

        // JWT Interceptor
        $httpProvider.interceptors.push('authInterceptor');
    }
])

.factory('authInterceptor', ['$q', '$injector', function($q, $injector) {
    return {
        request: function(config) {

            var isAuthEndpoint = config.url && config.url.indexOf('/api/auth/') !== -1;
            if (!isAuthEndpoint) {
                var AuthService = $injector.get('AuthService');
                var token = AuthService.getToken();
                if (token) {
                    config.headers = config.headers || {};
                    config.headers.Authorization = 'Bearer ' + token;
                }
            }
            return config;
        },
        responseError: function(rejection) {
            if (rejection.status === 401) {
                var AuthService = $injector.get('AuthService');
                AuthService.logout();
                var $location = $injector.get('$location');
                $location.path('/login');
            }
            return $q.reject(rejection);
        }
    };
}])

.run(['$rootScope', 'AuthService', '$location', function($rootScope, AuthService, $location) {

    $rootScope.isLoggedIn  = function() { return AuthService.isLoggedIn(); };
    $rootScope.isAdmin     = function() { return AuthService.isAdmin(); };
    $rootScope.isCustomer  = function() { return AuthService.isCustomer(); };
    $rootScope.isSupplier  = function() { return AuthService.isSupplier(); };

    $rootScope.currentUser = AuthService.getUser();

    $rootScope.logout = function() {
        AuthService.logout();
        $rootScope.currentUser = null;
        $location.path('/login');
    };

    $rootScope.showAlert = function(message, type) {
        $rootScope.globalAlert = { message: message, type: type || 'info' };
        setTimeout(function() {
            $rootScope.$apply(function() { $rootScope.globalAlert = {}; });
        }, 4500);
    };

    $rootScope.clearAlert = function() { $rootScope.globalAlert = {}; };

    $rootScope.$on('$routeChangeStart', function() {
        $rootScope.currentUser = AuthService.getUser();
    });
}]);
