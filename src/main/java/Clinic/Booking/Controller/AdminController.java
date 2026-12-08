package Clinic.Booking.Controller;

import java.util.List;
import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.ResponseBody;

import Clinic.Booking.Entities.DoctorEntity;
import Clinic.Booking.Service.AdminService;
import jakarta.servlet.http.HttpSession;

@Controller
public class AdminController {

    private final AdminService adminService;

    public AdminController(AdminService adminService) {
        this.adminService = adminService;
    }

    @GetMapping("/admin")
    public String adminHome() {
        return "redirect:/admin/login";
    }

    @GetMapping("/admin/login")
    public String adminLogin() {
        return "AdminLogin";
    }

    @GetMapping("/admin/dashboard")
    public String adminDashboard(HttpSession session) {

        if (!Boolean.TRUE.equals(session.getAttribute("adminLoggedIn"))) {
            return "redirect:/admin/login";
        }

        return "AdminDashboard";
    }

    @PostMapping("/admin/login/check")
    @ResponseBody
    public ResponseEntity<String> adminLoginCheck(
            @RequestBody Map<String, String> loginData,
            HttpSession session) {

        String username = loginData.get("username");
        String password = loginData.get("password");

        if (adminService.authenticate(username, password)) {

            session.setAttribute("adminLoggedIn", true);

            return ResponseEntity.ok("Admin login successful.");
        }

        return ResponseEntity
                .status(401)
                .body("Invalid admin ID or password.");
    }

    @GetMapping("/admin/pending-doctors")
    @ResponseBody
    public ResponseEntity<List<DoctorEntity>> getPendingDoctors(
            HttpSession session) {

        if (!Boolean.TRUE.equals(session.getAttribute("adminLoggedIn"))) {
            return ResponseEntity.status(401).build();
        }

        return ResponseEntity.ok(adminService.getPendingDoctors());
    }

    @PostMapping("/admin/approve-doctor/{doctorId}")
    @ResponseBody
    public ResponseEntity<String> approveDoctor(
            @PathVariable String doctorId,
            HttpSession session) {

        if (!Boolean.TRUE.equals(session.getAttribute("adminLoggedIn"))) {
            return ResponseEntity
                    .status(401)
                    .body("Admin login required.");
        }

        return adminService.approveDoctor(doctorId);
    }

    @PostMapping("/admin/logout")
    @ResponseBody
    public ResponseEntity<String> logout(HttpSession session) {

        session.invalidate();

        return ResponseEntity.ok("Logged out successfully.");
    }
}