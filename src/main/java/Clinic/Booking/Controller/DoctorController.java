package Clinic.Booking.Controller;


import java.util.List;
import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;

import Clinic.Booking.Dao.LoginDAO;
import Clinic.Booking.Entities.DoctorEntity;
import Clinic.Booking.Entities.AppointmentDetails;
import Clinic.Booking.Service.DoctorService;
import Clinic.Booking.Service.OtpService;
import jakarta.servlet.http.HttpSession;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseBody;






@Controller
public class DoctorController {

    private final DoctorService doctorService;
    private final OtpService otpService;

    private static final String PENDING_DOCTOR = "pendingDoctorRegistration";

    public DoctorController(DoctorService doctorService, OtpService otpService) {
        this.doctorService = doctorService;
        this.otpService = otpService;
    }
    
    @GetMapping("/doctor/login")
    public String DoctorLogin(){
        return "DoctorLogin";
    }

    @GetMapping("/doctor/register")
    public String DoctorRegister(){
        return "DoctorRegister";
    }

    @GetMapping("/doctor/dashboard")
    public String DoctorDashboard(){    
        return "DoctorDashboard";
    }   

    @GetMapping("/doctor/appointment")
    public String DoctorAppointment(){
        return "DoctorAppointments";
    }

    @GetMapping("/doctor/patientdetails")
    public String PatientDetails(){
        return "PatientDetails";
    }

    @GetMapping("/doctor/timeslots")
    public String DoctorTimeslots(){
        return "DoctorTimeSlots";
    }

    @GetMapping("/doctor/profile")
    public String DoctorProfile(){
        return "DoctorProfile";
    }


    @PostMapping("/doctor/register/send-otp")
    public ResponseEntity<String> sendDoctorRegistrationOtp(
            @RequestBody DoctorEntity doctor,
            HttpSession session) {

        ResponseEntity<String> validation = doctorService.checkDoctorRegistration(doctor);

        if (!validation.getStatusCode().is2xxSuccessful()) {
            return validation;
        }

        try {
            otpService.sendOtp(doctor.getMobile());
            session.setAttribute(PENDING_DOCTOR, doctor);
            return ResponseEntity.ok("OTP sent successfully.");
        } catch (Exception exception) {
            return ResponseEntity.status(502)
                    .body("Unable to send OTP. Please check the SMS configuration and try again.");
        }
    }

    @PostMapping("/doctor/register/resend-otp")
    public ResponseEntity<String> resendDoctorRegistrationOtp(HttpSession session) {

        DoctorEntity doctor = (DoctorEntity) session.getAttribute(PENDING_DOCTOR);

        if (doctor == null) {
            return ResponseEntity.badRequest().body("Registration session expired. Please register again.");
        }

        try {
            otpService.sendOtp(doctor.getMobile());
            return ResponseEntity.ok("OTP resent successfully.");
        } catch (Exception exception) {
            return ResponseEntity.status(502).body("Unable to resend OTP.");
        }
    }

    @PostMapping("/doctor/register/verify-otp")
    public ResponseEntity<String> verifyDoctorRegistrationOtp(
            @RequestBody Map<String, String> otpData,
            HttpSession session) {

        DoctorEntity doctor = (DoctorEntity) session.getAttribute(PENDING_DOCTOR);

        if (doctor == null) {
            return ResponseEntity.badRequest().body("Registration session expired. Please register again.");
        }

        String otp = otpData.get("otp");

        if (!otpService.verifyOtp(doctor.getMobile(), otp)) {
            return ResponseEntity.badRequest().body("Invalid or expired OTP.");
        }

        ResponseEntity<String> result = doctorService.saveVerifiedDoctor(doctor);
        session.removeAttribute(PENDING_DOCTOR);

        return result;
    }

    @PostMapping("/doctor/login/check")
    public ResponseEntity<String> verifyDoctorLogin(@RequestBody LoginDAO doctor){
        return doctorService.verifyDoctorLogin(doctor);
    }

    @GetMapping("/doctor/gettotalappointment/{DocMobile}")
    @ResponseBody
    public String getTotalAppointments(@PathVariable("DocMobile") String docMob) {
        return doctorService.getTotalAppointments(docMob);
    }

    @GetMapping("/doctor/gettotalpatients/{docMob}")
@ResponseBody
public long getTotalPatients(@PathVariable String docMob) {

    return doctorService.getUniquePatientCount(docMob);
}

@GetMapping("/doctor/getotalearnings/{DocMob}")
@ResponseBody
public Long getMethodName(@PathVariable("DocMob") String docMob) {
    return doctorService.getTotalEarnings(docMob);
}

@GetMapping("/doctor/gettodayappointmentlist/{DocMob}")
public ResponseEntity<List<AppointmentDetails>> gettodayappointmentlist(@PathVariable("DocMob") String docMob) {
    return doctorService.getTodayAppointmentList(docMob);
}

@PostMapping("/doctor/markcomplete/{appointmentId}")
public ResponseEntity<String> markAppointmentComplete(@PathVariable("appointmentId") String appointmentId) {
    return doctorService.markAppointmentComplete(appointmentId);
}

@GetMapping("/doctor/getallappointmentlist/{DocMob}")
public ResponseEntity<List<AppointmentDetails>> getallappointmentlist(@PathVariable("DocMob") String docMob) {
    return doctorService.getAllAppointmentList(docMob);
}

@GetMapping("/doctor/getappointment/{appointmentId}")
public ResponseEntity<AppointmentDetails> getAppointment(@PathVariable("appointmentId") String appointmentId) {
    return doctorService.getAppointmentDetails(appointmentId);
}
@PostMapping("/doctor/completeconsultation")
public ResponseEntity<String> completeConsultation(@RequestBody AppointmentDetails entity) {
    
    return doctorService.completeConsultation(entity);
}

@GetMapping("/doctor/getdoctorprofile/{DocMob}")
public ResponseEntity<DoctorEntity> getDoctorProfile(@PathVariable("DocMob") String docMob) {
    return doctorService.getDoctorProfile(docMob);

}

@PostMapping("/doctor/updateprofile")
public ResponseEntity<DoctorEntity> updateProfile(@RequestBody DoctorEntity doctor) {
    return doctorService.updateProfile(doctor);
}

}
