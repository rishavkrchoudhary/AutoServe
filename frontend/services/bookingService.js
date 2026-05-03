'use strict';

angular.module('autoserveApp')

.service('BookingService', ['$http', function($http) {
    var BASE = 'http://localhost:8080/api/bookings';

    // Customer
    this.createBooking = function(data) {
        return $http.post(BASE, data);
    };

    this.getMyBookings = function() {
        return $http.get(BASE + '/my');
    };

    this.getBookingById = function(id) {
        return $http.get(BASE + '/' + id);
    };

    this.cancelBooking = function(id) {
        return $http.delete(BASE + '/' + id);
    };

    this.payBill = function(id, paymentData) {
        return $http.post(BASE + '/' + id + '/pay', paymentData);
    };

   
    this.getGarageBookings = function() {
        return $http.get(BASE + '/garage');
    };

    this.confirmBooking = function(id) {
        return $http.put(BASE + '/' + id + '/confirm');
    };

    this.startWork = function(id) {
        return $http.put(BASE + '/' + id + '/start');
    };

    this.completeBooking = function(id, data) {
        return $http.put(BASE + '/' + id + '/complete', data);
    };

    this.addPart = function(bookingId, part) {
        return $http.post(BASE + '/' + bookingId + '/parts', part);
    };

    // Admin
    this.getAllBookings = function() {
        return $http.get(BASE + '/all');
    };
}]);
