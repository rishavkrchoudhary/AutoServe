'use strict';

angular.module('autoserveApp')

.service('PaymentService', ['$http', function($http) {
    var BASE = 'http://localhost:8080/api/payments';

    this.getMyPayments = function() {
        return $http.get(BASE + '/my');
    };

    this.getPaymentByBooking = function(bookingId) {
        return $http.get(BASE + '/booking/' + bookingId);
    };

    this.getAllPayments = function() {
        return $http.get(BASE + '/all');
    };
	
}]);
