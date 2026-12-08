package Clinic.Booking.Entities;

import org.springframework.data.mongodb.core.mapping.Document;

import lombok.Getter;

import org.springframework.data.annotation.Id;

import lombok.Setter;


@Document(collection = "users")
@Getter
@Setter
public class UserEntity {

    @Id
    String id;
    String name;
    String mobileNumber;
    String email;
    String gender;
    String password;
    Boolean mobileVerified = false;

}
