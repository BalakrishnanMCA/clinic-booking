package Clinic.Booking.Entities;


import lombok.Getter;
import lombok.Setter;



@Getter
@Setter
public class UpdateUserEntity {

    String name;
    String mobileNumber;
    String email;
    String gender;
    String oldpassword;
    String newpassword;
    String oldMobileNumber;
    String oldName;
    String oldEmail;
    String oldGender;
}
