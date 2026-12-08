package Clinic.Booking.Entities;

import java.util.List;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import lombok.Getter;
import lombok.Setter;

@Document(collection = "doctors")
@Getter
@Setter
public class DoctorEntity {

    @Id
    private String id;

    private String name;

    private String mobile;

    private String email;

    private String license;

    private Integer experience;

    private String qualification;

    private List<String> specializations;

    private String clinicName;

    private String clinicAddress;

    private String state;

    private String gender;

    private String district;

    private String city;

    private Integer pincode;

    private Double consultationFee;

    private String mapsLink;

    private String password;

    private Boolean mobileVerified = false;

    private Boolean approved = false;
}