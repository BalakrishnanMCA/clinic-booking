package Clinic.Booking.Controller;


import java.util.ArrayList;
import java.util.List;
import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.ResponseBody;

import Clinic.Booking.Dao.LoginDAO;
import Clinic.Booking.Entities.AppointmentDetails;
import Clinic.Booking.Entities.DoctorEntity;
import Clinic.Booking.Entities.TimeSlotEntity;
import Clinic.Booking.Entities.UserEntity;
import Clinic.Booking.Service.UserService;
import Clinic.Booking.Service.OtpService;
import jakarta.servlet.http.HttpSession;

import org.springframework.web.bind.annotation.RequestParam;

import Clinic.Booking.Entities.UpdateUserEntity;




@Controller
public class UserController {

    
    private final UserService userService;
    private final OtpService otpService;

    private static final String PENDING_USER = "pendingUserRegistration";

    public UserController(UserService userService, OtpService otpService) {
        this.userService = userService;
        this.otpService = otpService;
    }

    

    @GetMapping("/user/login")
    public String UserLogin(){
        return "UserLogin";
    }

    @GetMapping("/user/register")
    public String getRegisterPage(){
        return "UserRegister";
    }

    @GetMapping("/user/dashboard")
    public String UserDashboard(){   
        return "UserDashboard";
    }
    @GetMapping("/user/searchdoctor")
    public String searchDoctor() {
        return "SearchDoctor";
    }
    @GetMapping("/user/doctordetails")
    public String doctorDtails() {
        return "DoctorDetails";
    }

    @GetMapping("/user/bookappointment")
    public String bookAppointment() {
        return "BookAppointment";
    }
  
    @GetMapping("/user/payment")
    public String payment() {
        return "Payment";
    }

     @GetMapping("/user/appointmentSuccess")
    public String appointmentSuccess() {
        return "AppointmentSuccess";
    }

    @GetMapping("/user/appointmenthistory")
    public String appointmentHistory() {
        return "AppointmentHistory";
    }

    @GetMapping("/user/userProfile")
    public String userProfile() {
        return "UserProfile";
    }

    @GetMapping("/user/appointmentSummary")
    public String appointmentSummary() {
        return "appointment-summary";
    }


    @PostMapping("/user/register/send-otp")
    public ResponseEntity<String> sendUserRegistrationOtp(
            @RequestBody UserEntity user,
            HttpSession session) {

        ResponseEntity<String> validation = userService.checkUserRegistration(user);

        if (!validation.getStatusCode().is2xxSuccessful()) {
            return validation;
        }

        try {
            otpService.sendOtp(user.getMobileNumber());
            session.setAttribute(PENDING_USER, user);
            return ResponseEntity.ok("OTP sent successfully.");
        } catch (Exception exception) {
            return ResponseEntity.status(502)
                    .body("Unable to send OTP. Please check the SMS configuration and try again.");
        }
    }

    @PostMapping("/user/register/resend-otp")
    public ResponseEntity<String> resendUserRegistrationOtp(HttpSession session) {

        UserEntity user = (UserEntity) session.getAttribute(PENDING_USER);

        if (user == null) {
            return ResponseEntity.badRequest().body("Registration session expired. Please register again.");
        }

        try {
            otpService.sendOtp(user.getMobileNumber());
            return ResponseEntity.ok("OTP resent successfully.");
        } catch (Exception exception) {
            return ResponseEntity.status(502).body("Unable to resend OTP.");
        }
    }

    @PostMapping("/user/register/verify-otp")
    public ResponseEntity<String> verifyUserRegistrationOtp(
            @RequestBody Map<String, String> otpData,
            HttpSession session) {

        UserEntity user = (UserEntity) session.getAttribute(PENDING_USER);

        if (user == null) {
            return ResponseEntity.badRequest().body("Registration session expired. Please register again.");
        }

        if (!otpService.verifyOtp(user.getMobileNumber(), otpData.get("otp"))) {
            return ResponseEntity.badRequest().body("Invalid or expired OTP.");
        }

        ResponseEntity<String> result = userService.saveVerifiedUser(user);
        session.removeAttribute(PENDING_USER);

        return result;
    }

    @PostMapping("/user/login/check")
    public ResponseEntity<String> UserLoginCheck(@RequestBody LoginDAO user){
        
        return userService.VerifyUserForLogin(user);
    }

    @GetMapping("/user/doctors/specialization/{specialization}")
    @ResponseBody
    public ArrayList<DoctorEntity> getDoctorsBySpecialization(@PathVariable String specialization) {
        return userService.getDoctorsBySpecialization(specialization);
    }

    @PostMapping("/timeslots/get")
    @ResponseBody
    public List<String> getAvailableTimeSlots(@RequestBody TimeSlotEntity data) {
        return userService.getAvailableTimeSlots(data);
    }

    @PostMapping("/timeslots/add")
    @ResponseBody
    public ResponseEntity<String> saveTimeSlots(@RequestBody TimeSlotEntity data) {
        return userService.saveTimeSlots(data);
    }

    @PostMapping("/user/bookingDetails")
    public ResponseEntity<String> postMethodName(@RequestBody AppointmentDetails entity) {
        
        return userService.saveAppointmentDetails(entity);

    }

    @GetMapping("/user/getAllAppointments/{mobile}")
    @ResponseBody
    public ResponseEntity<List<AppointmentDetails>> getAllAppointments(@PathVariable String mobile) {
        return userService.getAllAppointmentsByMobile(mobile);
    }
    
    @GetMapping("/user/getUser/{mobile}")
    @ResponseBody
    public UserEntity getMethodName(@PathVariable String mobile) {
        return userService.retriveUser(mobile);
    }

    @PostMapping("/user/updateprofile")
    public ResponseEntity<String> UpdateUserDetails(@RequestBody UpdateUserEntity data){

        return userService.UpdateUserDetails(data);

    } 

    @GetMapping("/user/finddoctors/{specialization}/{location}")
    public ResponseEntity<List<DoctorEntity>> getDoctorBySpecAndLoc(@PathVariable("specialization") String specialization,@PathVariable("location") String district) {
        return userService.getDoctorBySpecAndLoc(specialization,district);
    }
    
    
}
