package Clinic.Booking.Entities;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import lombok.Getter;
import lombok.Setter;

@Document(collection="AppointmentDetails")
@Getter
@Setter
public class AppointmentDetails {

    @Id
    String id;
    String patientName;
    String patientMobile;
    String patientAge;
    String patientGender;
    String patientDescription;
    String appointmentDate;
    String selectedTimeSlot;
    String consultationFee;
    String doctorMobile;
    String doctorName;
    String specialization;
    String doctorEmail;
    String doctorQualification;
    String doctorExperience;
    String status;
    String prescription;
    String doctorNotes;
    String platformFee;
    
}
