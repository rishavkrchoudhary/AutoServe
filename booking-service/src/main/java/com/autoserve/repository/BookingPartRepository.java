package com.autoserve.repository;

import com.autoserve.entity.BookingPart;
import org.springframework.data.jpa.repository.JpaRepository;

public interface BookingPartRepository extends JpaRepository<BookingPart, Long> {
}