'use strict';

angular.module('autoserveApp')

.service('AuthService', ['$http', function($http) {
    var API_URL = 'http://localhost:8080/api/auth';

    function normalizeRole(role) {
        if (!role) return '';
        var upper = String(role).toUpperCase();
        return upper.indexOf('ROLE_') === 0 ? upper : ('ROLE_' + upper);
    }

    function saveSession(data, fallback) {
        var username = data.username || (fallback && fallback.username) || '';
        var firstName = data.firstName || (fallback && fallback.firstName) || '';
        var lastName = data.lastName || (fallback && fallback.lastName) || '';

        localStorage.setItem('as_token', data.token);
        localStorage.setItem('as_user', JSON.stringify({
            userId:        data.userId,
            username:      username,
            firstName:     firstName,
            lastName:      lastName,
            fullName:      (firstName + ' ' + lastName).trim() || username,
            role:          normalizeRole(data.role),
            vehicleNumber: data.vehicleNumber || null,
            vehicleMake:   data.vehicleMake   || null,
            vehicleModel:  data.vehicleModel  || null,
            vehicleYear:   data.vehicleYear   || null,
            fuelType:      data.fuelType      || null
        }));
    }

    this.register = function(userData) {
        return $http.post(API_URL + '/register', userData)
            .then(function(response) {
                saveSession(response.data, userData);
                return response;
            });
    };

    this.login = function(credentials) {
        return $http.post(API_URL + '/login', credentials)
            .then(function(response) {
                saveSession(response.data, credentials);
                return response;
            });
    };

    this.logout = function() {
        localStorage.removeItem('as_token');
        localStorage.removeItem('as_user');
    };

    this.isLoggedIn  = function() { return !!localStorage.getItem('as_token'); };

    this.isAdmin = function() {
        var u = this.getUser();
        return u && u.role === 'ROLE_ADMIN';
    };

    this.isCustomer = function() {
        var u = this.getUser();
        return u && u.role === 'ROLE_CUSTOMER';
    };

    this.isSupplier = function() {
        var u = this.getUser();
        return u && u.role === 'ROLE_SUPPLIER';
    };

    this.getToken = function() { return localStorage.getItem('as_token'); };

    this.getUser = function() {
        var u = localStorage.getItem('as_user');
        return u ? JSON.parse(u) : null;
		
    };
}]);
