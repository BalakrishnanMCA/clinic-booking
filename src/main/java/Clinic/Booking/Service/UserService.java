package Clinic.Booking.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;

import Clinic.Booking.Dao.LoginDAO;
import Clinic.Booking.Entities.AppointmentDetails;
import Clinic.Booking.Entities.DoctorEntity;
import Clinic.Booking.Entities.TimeSlotEntity;
import Clinic.Booking.Entities.UpdateUserEntity;
import Clinic.Booking.Entities.UserEntity;
import Clinic.Booking.Repository.AppointmentRepository;
import Clinic.Booking.Repository.DoctorRepository;
import Clinic.Booking.Repository.TimeSlotRepository;
import Clinic.Booking.Repository.UserRepository;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final DoctorRepository doctorRepository;
    private final TimeSlotRepository timeSlotRepository;
    private final AppointmentRepository appointmentRepository;

    private final Logger log = LoggerFactory.getLogger(UserService.class);

    public UserService(
            UserRepository userRepository,
            DoctorRepository doctorRepository,
            TimeSlotRepository timeSlotRepository,
            AppointmentRepository appointmentRepository) {

        this.userRepository = userRepository;
        this.doctorRepository = doctorRepository;
        this.timeSlotRepository = timeSlotRepository;
        this.appointmentRepository = appointmentRepository;
    }

    // ============================================================
    // USER REGISTRATION
    // ============================================================

    public ResponseEntity<String> checkUserRegistration(UserEntity user) {

        if (user == null ||
                user.getMobileNumber() == null ||
                !user.getMobileNumber().matches("\\d{10}")) {

            return ResponseEntity
                    .badRequest()
                    .body("Please enter a valid 10-digit mobile number.");
        }

        if (userRepository.findByMobileNumber(user.getMobileNumber()) != null) {

            return ResponseEntity
                    .badRequest()
                    .body("User with this mobile number already exists.");
        }

        return ResponseEntity.ok("User details validated.");
    }


    // ============================================================
    // SAVE VERIFIED USER
    // ============================================================

    public ResponseEntity<String> saveVerifiedUser(UserEntity user) {

        if (userRepository.findByMobileNumber(user.getMobileNumber()) != null) {

            return ResponseEntity
                    .badRequest()
                    .body("User with this mobile number already exists.");
        }

        user.setMobileVerified(true);

        UserEntity savedUser = userRepository.save(user);

        if (savedUser.getId() != null) {

            log.info("User registered with mobile: {}",
                    user.getMobileNumber());

            return ResponseEntity.ok("User registered successfully");
        }

        return ResponseEntity
                .status(500)
                .body("User registration failed");
    }


    // ============================================================
    // USER LOGIN
    // ============================================================

    public ResponseEntity<String> VerifyUserForLogin(LoginDAO user) {

        log.info("Login attempt for mobile: {}",
                user.getMobileNumber());

        UserEntity userEntity =
                userRepository.findByMobileNumber(
                        user.getMobileNumber());

        if (userEntity != null &&
                userEntity.getPassword().equals(user.getPassword())) {

            return ResponseEntity.ok("User login successful");

        } else {

            return ResponseEntity
                    .status(401)
                    .body("Invalid mobile number or password");
        }
    }


    // ============================================================
    // GET DOCTORS BY SPECIALIZATION
    // ============================================================

    public ArrayList<DoctorEntity> getDoctorsBySpecialization(
            String specialization) {

        ArrayList<DoctorEntity> doctorEntities =
                doctorRepository.findBySpecializations(specialization);

        if (doctorEntities != null) {

            doctorEntities.removeIf(
                    doctor -> !Boolean.TRUE.equals(
                            doctor.getApproved()));

            return doctorEntities;

        } else {

            return new ArrayList<>();
        }
    }


    // ============================================================
    // GET AVAILABLE TIME SLOTS
    // ============================================================

    public List<String> getAvailableTimeSlots(
            TimeSlotEntity data) {

        Optional<TimeSlotEntity> optionalTimeSlot =
                timeSlotRepository
                        .findByDoctorMobileAndAppointmentDate(
                                data.getDoctorMobile(),
                                data.getAppointmentDate());

        log.info("Appointment date: {}",
                data.getAppointmentDate());

        log.info("Doctor mobile: {}",
                data.getDoctorMobile());

        log.info("Time slot result: {}",
                optionalTimeSlot);

        if (optionalTimeSlot.isPresent()) {

            List<String> availableTimeSlots =
                    optionalTimeSlot
                            .get()
                            .getBookedSlots();

            log.info("Booked slots: {}",
                    availableTimeSlots);

            return availableTimeSlots;

        } else {

            return new ArrayList<>();
        }
    }


    // ============================================================
    // SAVE TIME SLOTS
    // ============================================================

    public ResponseEntity<String> saveTimeSlots(
            TimeSlotEntity data) {

        Optional<TimeSlotEntity> optionalTimeSlot =
                timeSlotRepository
                        .findByDoctorMobileAndAppointmentDate(
                                data.getDoctorMobile(),
                                data.getAppointmentDate());

        if (optionalTimeSlot.isPresent()) {

            TimeSlotEntity existingTimeSlot =
                    optionalTimeSlot.get();

            existingTimeSlot
                    .getBookedSlots()
                    .addAll(data.getBookedSlots());

            timeSlotRepository.save(existingTimeSlot);

        } else {

            timeSlotRepository.save(data);
        }

        return ResponseEntity.ok(
                "Time slots saved successfully");
    }


    // ============================================================
    // SAVE APPOINTMENT
    // ============================================================

    public ResponseEntity<String> saveAppointmentDetails(
            AppointmentDetails data) {

        AppointmentDetails appointment =
                appointmentRepository.save(data);

        if (appointment.getId() != null) {

            return ResponseEntity.ok(
                    "Appointment booked successfully");

        } else {

            return ResponseEntity
                    .status(400)
                    .body("Appointment booking failed");
        }
    }


    // ============================================================
    // GET ALL APPOINTMENTS BY MOBILE
    // ============================================================

    public ResponseEntity<List<AppointmentDetails>>
            getAllAppointmentsByMobile(String mobile) {

        List<AppointmentDetails> appointmentList =
                appointmentRepository
                        .findByPatientMobile(mobile);

        return ResponseEntity.ok(appointmentList);
    }


    // ============================================================
    // RETRIEVE USER
    // ============================================================

    public UserEntity retriveUser(String mobile) {

        UserEntity user =
                userRepository.findByMobileNumber(mobile);

        if (user != null) {

            log.info("User retrieved: {}",
                    user.getMobileNumber());

        } else {

            log.info("User not found for mobile: {}",
                    mobile);
        }

        return user;
    }


    // ============================================================
    // UPDATE USER PROFILE
    // ============================================================

    public ResponseEntity<String> UpdateUserDetails(
            UpdateUserEntity data) {

        log.info(
                "Old mobile number received: {}",
                data.getOldMobileNumber());

        log.info(
                "New mobile number received: {}",
                data.getMobileNumber());


        // --------------------------------------------------------
        // FIND USER
        // --------------------------------------------------------

        UserEntity oldData =
                userRepository.findByMobileNumber(
                        data.getOldMobileNumber());


        if (oldData == null) {

            log.info(
                    "User not found for mobile: {}",
                    data.getOldMobileNumber());

            return ResponseEntity
                    .status(404)
                    .body("User not found");
        }


        log.info("Existing user found: {}",
                oldData.getMobileNumber());


        // --------------------------------------------------------
        // TRACK WHETHER ANYTHING CHANGED
        // --------------------------------------------------------

        boolean changed = false;


        // --------------------------------------------------------
        // NAME
        // --------------------------------------------------------

        if (data.getName() != null &&
                !data.getName().equals(data.getOldName())) {

            oldData.setName(data.getName());

            changed = true;

            log.info("Name changed");
        }


        // --------------------------------------------------------
        // EMAIL
        // --------------------------------------------------------

        if (data.getEmail() != null &&
                !data.getEmail().equals(data.getOldEmail())) {

            oldData.setEmail(data.getEmail());

            changed = true;

            log.info("Email changed");
        }


        // --------------------------------------------------------
        // MOBILE NUMBER
        // --------------------------------------------------------

        if (data.getMobileNumber() != null &&
                !data.getMobileNumber()
                        .equals(data.getOldMobileNumber())) {

            oldData.setMobileNumber(
                    data.getMobileNumber());

            changed = true;

            log.info("Mobile number changed");
        }


        // --------------------------------------------------------
        // GENDER
        // --------------------------------------------------------

        if (data.getGender() != null &&
                !data.getGender().equals(data.getOldGender())) {

            oldData.setGender(data.getGender());

            changed = true;

            log.info("Gender changed");
        }


        // --------------------------------------------------------
        // PASSWORD
        // --------------------------------------------------------

        if (data.getNewpassword() != null &&
                !data.getNewpassword().isEmpty()) {


            // Check current password

            if (data.getOldpassword() == null ||
                    !data.getOldpassword()
                            .equals(oldData.getPassword())) {

                log.info("Current password is incorrect");

                return ResponseEntity
                        .status(400)
                        .body("Current password is incorrect");
            }


            // Set new password

            oldData.setPassword(
                    data.getNewpassword());

            changed = true;

            log.info("Password changed successfully");
        }


        // --------------------------------------------------------
        // NOTHING CHANGED
        // --------------------------------------------------------

        if (!changed) {

            return ResponseEntity
                    .ok("No changes were made");
        }


        // --------------------------------------------------------
        // SAVE USER
        // --------------------------------------------------------

        try {

            UserEntity savedUser =
                    userRepository.save(oldData);

            if (savedUser.getId() != null) {

                log.info(
                        "User profile updated successfully for mobile: {}",
                        savedUser.getMobileNumber());

                return ResponseEntity.ok(
                        "Profile updated successfully");
            }

            return ResponseEntity
                    .status(500)
                    .body("Profile update failed");

        } catch (Exception exception) {

            log.error(
                    "Error occurred while updating user profile",
                    exception);

            return ResponseEntity
                    .status(500)
                    .body("Internal server error");
        }
    }


    // ============================================================
    // GET DOCTORS BY SPECIALIZATION AND DISTRICT
    // ============================================================

    public ResponseEntity<List<DoctorEntity>>
            getDoctorBySpecAndLoc(
                    String specialization,
                    String district) {

        List<DoctorEntity> optionalDoctorsList =
                doctorRepository
                        .findBySpecializationsAndDistrictAndApprovedTrue(
                                specialization,
                                district);

        ArrayList<DoctorEntity> doctorsList =
                new ArrayList<>(
                        optionalDoctorsList.stream().toList());

        return ResponseEntity.ok(doctorsList);
    }
}