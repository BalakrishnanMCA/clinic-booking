package Clinic.Booking.Service;

import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.util.Base64;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

/**
 * Twilio Messaging API integration for non-OTP notifications such as
 * the doctor approval message.
 *
 * OTPs are handled separately by OtpService + Twilio Verify.
 */
@Service
public class SmsService {

    private final HttpClient httpClient = HttpClient.newHttpClient();

    @Value("${twilio.account-sid:}")
    private String accountSid;

    @Value("${twilio.auth-token:}")
    private String authToken;

    @Value("${twilio.messaging-service-sid:}")
    private String messagingServiceSid;

    @Value("${twilio.from-number:}")
    private String fromNumber;

    public void sendDoctorApprovalSms(String mobile, String doctorName) {
        requireConfiguration();

        String form = "To=" + encode(toInternationalMobile(mobile));

        if (messagingServiceSid != null && !messagingServiceSid.isBlank()) {
            form += "&MessagingServiceSid=" + encode(messagingServiceSid);
        } else {
            if (fromNumber == null || fromNumber.isBlank()) {
                throw new IllegalStateException(
                        "Configure TWILIO_MESSAGING_SERVICE_SID or TWILIO_FROM_NUMBER "
                                + "for doctor approval SMS.");
            }
            form += "&From=" + encode(fromNumber);
        }

        String safeName = (doctorName == null || doctorName.isBlank())
                ? "Doctor"
                : doctorName.trim();

        String message = "Dear " + safeName
                + ", your doctor registration with ClinicBooking has been approved."
                + " You can now login to your doctor account.";

        form += "&Body=" + encode(message);

        HttpRequest request = HttpRequest.newBuilder()
                .uri(URI.create("https://api.twilio.com/2010-04-01/Accounts/"
                        + encodePath(accountSid) + "/Messages.json"))
                .header("Authorization", basicAuth())
                .header("Content-Type", "application/x-www-form-urlencoded")
                .POST(HttpRequest.BodyPublishers.ofString(form))
                .build();

        try {
            HttpResponse<String> response =
                    httpClient.send(request, HttpResponse.BodyHandlers.ofString());

            if (response.statusCode() < 200 || response.statusCode() >= 300) {
                throw new IllegalStateException(
                        "Twilio approval SMS failed. Response: " + response.body());
            }
        } catch (InterruptedException exception) {
            Thread.currentThread().interrupt();
            throw new IllegalStateException("Approval SMS request was interrupted.", exception);
        } catch (Exception exception) {
            if (exception instanceof IllegalStateException) {
                throw (IllegalStateException) exception;
            }
            throw new IllegalStateException("Unable to send approval SMS through Twilio.", exception);
        }
    }

    private String toInternationalMobile(String mobile) {
        String digits = mobile == null ? "" : mobile.replaceAll("\\D", "");

        if (digits.startsWith("91") && digits.length() == 12) {
            return "+" + digits;
        }

        if (digits.length() == 10) {
            return "+91" + digits;
        }

        throw new IllegalArgumentException("Mobile number must contain 10 digits.");
    }

    private void requireConfiguration() {
        if (accountSid == null || accountSid.isBlank()
                || authToken == null || authToken.isBlank()) {
            throw new IllegalStateException(
                    "Twilio is not configured. Set TWILIO_ACCOUNT_SID and TWILIO_AUTH_TOKEN.");
        }
    }

    private String basicAuth() {
        String credentials = accountSid + ":" + authToken;
        return "Basic " + Base64.getEncoder()
                .encodeToString(credentials.getBytes(StandardCharsets.UTF_8));
    }

    private String encode(String value) {
        return URLEncoder.encode(value, StandardCharsets.UTF_8);
    }

    private String encodePath(String value) {
        return URLEncoder.encode(value, StandardCharsets.UTF_8)
                .replace("+", "%20");
    }
}
