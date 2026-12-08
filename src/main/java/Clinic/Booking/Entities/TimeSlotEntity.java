package Clinic.Booking.Entities;

import java.util.ArrayList;
import java.util.List;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import lombok.Getter;
import lombok.Setter;

@Document(collection = "TimeSlot")
@Getter
@Setter
public class TimeSlotEntity {

   @Id
    private String id;

    private String doctorMobile;

    private String appointmentDate;

    private List<String> bookedSlots = new ArrayList<>();

}
