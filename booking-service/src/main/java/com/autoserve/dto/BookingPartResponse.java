package com.autoserve.dto;

import com.autoserve.entity.BookingPart;
import lombok.Data;

import java.math.BigDecimal;

@Data
public class BookingPartResponse {

    private Long id;
    private String partName;
    private String partNumber;
    private Integer quantity;
    private BigDecimal unitCost;
    private BigDecimal totalCost;

    public static BookingPartResponse from(BookingPart p) {
        BookingPartResponse r = new BookingPartResponse();
        r.setId(p.getId());
        r.setPartName(p.getPartName());
        r.setPartNumber(p.getPartNumber());
        r.setQuantity(p.getQuantity());
        r.setUnitCost(p.getUnitCost());
        r.setTotalCost(p.getTotalCost());
        return r;
    }
}
