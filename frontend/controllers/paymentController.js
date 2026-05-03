'use strict';

angular.module('autoserveApp')

.controller('PaymentController', ['$scope', '$rootScope', 'PaymentService',
    function($scope, $rootScope, PaymentService) {

        $scope.loading  = false;
        $scope.payments = [];
        $scope.summary  = {
            totalTransactions: 0,
            successfulPayments: 0,
            failedPayments: 0,
            totalPaid: 0
        };

        function toNumber(value) {
            var n = Number(value);
            return isNaN(n) ? 0 : n;
        }

        function normalizePayment(p) {
            return {
                id: p.id,
                bookingId: p.bookingId,
                amount: toNumber(p.amount),
                status: p.status || 'UNKNOWN',
                cardLast4: p.cardLast4 || null,
                transactionId: p.transactionId || null,
                paidAt: p.paidAt || null
            };
        }

        function recomputeSummary() {
            var success = 0;
            var failed = 0;
            var paid = 0;

            $scope.payments.forEach(function(p) {
                if (p.status === 'SUCCESS') {
                    success += 1;
                    paid += toNumber(p.amount);
                } else {
                    failed += 1;
                }
            });

            $scope.summary.totalTransactions = $scope.payments.length;
            $scope.summary.successfulPayments = success;
            $scope.summary.failedPayments = failed;
            $scope.summary.totalPaid = paid;
        }

        $scope.loading = true;
        PaymentService.getMyPayments()
        .then(function(res) {
            var list = Array.isArray(res.data) ? res.data : [];
            $scope.payments = list
                .map(normalizePayment)
                .sort(function(a, b) {
                    return new Date(b.paidAt || 0) - new Date(a.paidAt || 0);
                });
            recomputeSummary();
        })
        .catch(function() { $rootScope.showAlert('Could not load payments.', 'danger'); })
        .finally(function() { $scope.loading = false; });

        $scope.paymentStatusClass = function(status) {
            return status === 'SUCCESS' ? 'payment-paid' : 'payment-unpaid';
        };

        $scope.paymentStatusText = function(status) {
            var map = {
                SUCCESS: 'Paid',
                DECLINED: 'Declined',
                INSUFFICIENT_FUNDS: 'Insufficient Funds',
                EXPIRED: 'Card Expired',
                UNKNOWN: 'Unknown'
            };
            return map[status] || status;
        };

        $scope.cardText = function(payment) {
            return payment.cardLast4 ? ('**** ' + payment.cardLast4) : '-';
        };
    
		}
]);
