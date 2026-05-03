'use strict';

angular.module('autoserveApp')

.service('GarageService', ['$http', function($http) {
    var BASE = 'http://localhost:8080/api/garages';

    this.getAllGarages = function() {
        return $http.get(BASE);
    };

    this.getGarageById = function(id) {
        return $http.get(BASE + '/' + id);
    };

    this.searchGarages = function(query) {
        return $http.get(BASE + '/search', { params: { q: query } });
    };

    this.getBySpecialization = function(spec) {
        return $http.get(BASE + '/specialization/' + spec);
    };

    
    this.getMyGarage = function() {
        return $http.get(BASE + '/my');
    };

    // Supplier: update services
    this.addService = function(service) {
        return $http.post(BASE + '/services', service);
    };

    this.removeService = function(serviceId) {
        return $http.delete(BASE + '/services/' + serviceId);
    };

    // Admin: getAllGarages uses /all endpoint
    this.getAllGaragesAdmin = function() {
        return $http.get(BASE + '/all');
    };

    // Supplier registration fallback: create garage profile directly
    this.registerGarageProfile = function(data) {
        return $http.post(BASE + '/register', data);
    };

    this.activateGarageByMechanic = function(mechanicId) {
        return $http.put(BASE + '/admin/mechanic/' + mechanicId + '/activate');
    };

    this.deactivateGarageByMechanic = function(mechanicId) {
        return $http.put(BASE + '/admin/mechanic/' + mechanicId + '/deactivate');
    };
}]);
