'use strict';

angular.module('autoserveApp')

.service('AdminService', ['$http', function($http) {
    var BASE = 'http://localhost:8080/api/admin';

    this.getAllCustomers  = function() { return $http.get(BASE + '/customers'); };
    this.getAllMechanics  = function() { return $http.get(BASE + '/mechanics'); };
    this.getAllAdmins     = function() { return $http.get(BASE + '/admins'); };

    this.verifyMechanic = function(mechanicId) {
        return $http.put(BASE + '/mechanics/' + mechanicId + '/verify');
    };

    this.deleteCustomer = function(id) { return $http.delete(BASE + '/customers/' + id); };
    this.deleteMechanic = function(id) { return $http.delete(BASE + '/mechanics/' + id); };
    this.disableCustomer = function(id) { return $http.put(BASE + '/customers/' + id + '/disable'); };
    this.enableCustomer  = function(id) { return $http.put(BASE + '/customers/' + id + '/enable'); };
    this.disableMechanic = function(id) { return $http.put(BASE + '/mechanics/' + id + '/disable'); };
    this.enableMechanic  = function(id) { return $http.put(BASE + '/mechanics/' + id + '/enable'); };

    this.createAdmin = function(data) { return $http.post(BASE + '/admins', data); };

}]);
