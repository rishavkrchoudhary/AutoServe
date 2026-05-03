'use strict';

angular.module('autoserveApp')

.controller('BookingController', ['$scope', '$rootScope', '$location', 'BookingService', 'AuthService',
    function($scope, $rootScope, $location, BookingService, AuthService) {

        $scope.loading         = false;
        $scope.bookings        = [];
        $scope.selectedBooking = null;
        $scope.showDetail      = false;

        
        if ($location.path() === '/bookings/my') {
            $scope.loading = true;

            BookingService.getMyBookings()
            .then(function(res) { $scope.bookings = res.data; })
            .catch(function() { $rootScope.showAlert('Could not load your bookings.', 'danger'); })
            .finally(function() { $scope.loading = false; });

            $scope.viewDetail = function(b) {
                $scope.selectedBooking = b;
                $scope.showDetail      = true;
                $scope.payForm         = { cardNumber: '' };
                $scope.payError        = null;
                $scope.payLoading      = false;
            };

            $scope.closeDetail = function() {
                $scope.showDetail      = false;
                $scope.selectedBooking = null;
            };

            $scope.cancelBooking = function(b) {
                if (!confirm('Cancel booking #' + b.id + '?')) return;
                BookingService.cancelBooking(b.id)
                .then(function(res) {
                    var idx = $scope.bookings.findIndex(function(x) { return x.id === b.id; });
                    if (idx !== -1) $scope.bookings[idx] = res.data;
                    $scope.closeDetail();
                    $rootScope.showAlert('Booking cancelled.', 'success');
                })
                .catch(function(err) {
                    $rootScope.showAlert((err.data && err.data.error) || 'Could not cancel booking.', 'danger');
                });
            };

            $scope.payBill = function(b) {
                $scope.payError   = null;
                $scope.payLoading = true;
                BookingService.payBill(b.id, {
                        cardNumber:     $scope.payForm.cardNumber,
                        cardExpiry:     $scope.payForm.cardExpiry,
                        cardCvv:        $scope.payForm.cardCvv,
                        cardHolderName: $scope.payForm.cardHolderName
                    })
                .then(function(res) {
                    // Reload bookings to get updated paymentStatus
                    BookingService.getMyBookings().then(function(r) {
                        $scope.bookings = r.data;
                        var updated = $scope.bookings.find(function(x) { return x.id === b.id; });
                        if (updated) $scope.selectedBooking = updated;
                    });
                    $rootScope.showAlert('Payment ' + res.data.status + '! Transaction: ' + res.data.transactionId, 'success');
                })
                .catch(function(err) {
                    $scope.payError = (err.data && (err.data.error || err.data.message)) || 'Payment failed.';
                })
                .finally(function() { $scope.payLoading = false; });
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

        // ── Supplier: Incoming Bookings ────────────────────────────────
        if ($location.path() === '/bookings/incoming') {
            $scope.loading = true;
            $scope.completeForm = { finalAmount: null, completionNotes: '' };
            $scope.newPart = { partName: '', partNumber: '', quantity: 1, unitCost: null };
            $scope.showCompleteModal = false;
            $scope.completeError     = null;

            BookingService.getGarageBookings()
            .then(function(res) { $scope.bookings = res.data; })
            .catch(function() { $rootScope.showAlert('Could not load bookings.', 'danger'); })
            .finally(function() { $scope.loading = false; });

            $scope.viewDetail = function(b) {
                $scope.selectedBooking = b;
                $scope.showDetail      = true;
                $scope.completeForm    = { finalAmount: null, completionNotes: '' };
                $scope.newPart         = { partName: '', partNumber: '', quantity: 1, unitCost: null };
                $scope.completeError   = null;
            };

            $scope.closeDetail = function() {
                $scope.showDetail      = false;
                $scope.selectedBooking = null;
            };

            $scope.confirmBooking = function(b) {
                BookingService.confirmBooking(b.id)
                .then(function(res) { _refreshBooking(res.data); $rootScope.showAlert('Booking confirmed!', 'success'); })
                .catch(function(err) { $rootScope.showAlert((err.data && err.data.error) || 'Error.', 'danger'); });
            };

            $scope.startWork = function(b) {
                BookingService.startWork(b.id)
                .then(function(res) { _refreshBooking(res.data); $rootScope.showAlert('Work started.', 'success'); })
                .catch(function(err) { $rootScope.showAlert((err.data && err.data.error) || 'Error.', 'danger'); });
            };

            $scope.addPart = function(b) {
                BookingService.addPart(b.id, {
                    partName:   $scope.newPart.partName,
                    partNumber: $scope.newPart.partNumber,
                    quantity:   $scope.newPart.quantity,
                    unitCost:   $scope.newPart.unitCost
                })
                .then(function(res) {
                    _refreshBooking(res.data);
                    $scope.newPart = { partName: '', partNumber: '', quantity: 1, unitCost: null };
                    $rootScope.showAlert('Part added.', 'success');
                })
                .catch(function(err) { $rootScope.showAlert((err.data && err.data.error) || 'Error.', 'danger'); });
            };

            $scope.completeBooking = function(b) {
                $scope.completeError = null;
                if (!$scope.completeForm.finalAmount) {
                    $scope.completeError = 'Please enter the final amount.';
                    return;
                }
                BookingService.completeBooking(b.id, {
                    finalAmount:     $scope.completeForm.finalAmount,
                    completionNotes: $scope.completeForm.completionNotes
                })
                .then(function(res) {
                    _refreshBooking(res.data);
                    $rootScope.showAlert('Booking marked as complete. Bill generated!', 'success');
                })
                .catch(function(err) {
                    $scope.completeError = (err.data && err.data.error) || 'Error completing booking.';
                });
            };

            function _refreshBooking(updated) {
                var idx = $scope.bookings.findIndex(function(x) { return x.id === updated.id; });
                if (idx !== -1) $scope.bookings[idx] = updated;
                if ($scope.selectedBooking && $scope.selectedBooking.id === updated.id) {
                    $scope.selectedBooking = updated;
                }
            }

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
