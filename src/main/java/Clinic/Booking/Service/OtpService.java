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
 * Twilio Verify V2 integration used for user and doctor mobile verification.
 *
 * The application never generates or stores the OTP. Twilio generates the code,
 * sends it to the requested mobile number and validates the code entered by the user.
 */
@Service
public class OtpService {

    private final HttpClient httpClient = HttpClient.newHttpClient();

    @Value("${twilio.account-sid:}")
    private String accountSid;

    @Value("${twilio.auth-token:}")
    private String authToken;

    @Value("${twilio.verify-service-sid:}")
    private String verifyServiceSid;

    public void sendOtp(String mobile) {
        requireConfiguration();

        String url = "https://verify.twilio.com/v2/Services/"
                + encodePath(verifyServiceSid)
                + "/Verifications";

        String form = "To=" + encode(toInternationalMobile(mobile))
                + "&Channel=sms";

        HttpRequest request = HttpRequest.newBuilder()
                .uri(URI.create(url))
                .header("Authorization", basicAuth())
                .header("Content-Type", "application/x-www-form-urlencoded")
                .POST(HttpRequest.BodyPublishers.ofString(form))
                .build();

        try {
            HttpResponse<String> response =
                    httpClient.send(request, HttpResponse.BodyHandlers.ofString());

            if (response.statusCode() < 200 || response.statusCode() >= 300) {
                throw new IllegalStateException(
                        "Twilio could not send OTP. Response: " + response.body());
            }
        } catch (InterruptedException exception) {
            Thread.currentThread().interrupt();
            throw new IllegalStateException("OTP request was interrupted.", exception);
        } catch (Exception exception) {
            if (exception instanceof IllegalStateException) {
                throw (IllegalStateException) exception;
            }
            throw new IllegalStateException("Unable to send OTP through Twilio.", exception);
        }
    }

    public boolean verifyOtp(String mobile, String otp) {
        if (otp == null || !otp.matches("\\d{4,10}")) {
            return false;
        }

        try {
            requireConfiguration();

            String url = "https://verify.twilio.com/v2/Services/"
                    + encodePath(verifyServiceSid)
                    + "/VerificationCheck";

            String form = "To=" + encode(toInternationalMobile(mobile))
                    + "&Code=" + encode(otp);

            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(url))
                    .header("Authorization", basicAuth())
                    .header("Content-Type", "application/x-www-form-urlencoded")
                    .POST(HttpRequest.BodyPublishers.ofString(form))
                    .build();

            HttpResponse<String> response =
                    httpClient.send(request, HttpResponse.BodyHandlers.ofString());

            if (response.statusCode() < 200 || response.statusCode() >= 300) {
                return false;
            }

            String body = response.body() == null ? "" : response.body();
            return body.contains("\"status\":\"approved\"")
                    || body.contains("\"status\": \"approved\"");

        } catch (InterruptedException exception) {
            Thread.currentThread().interrupt();
            return false;
        } catch (Exception exception) {
            return false;
        }
    }

    public String toInternationalMobile(String mobile) {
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
                || authToken == null || authToken.isBlank()
                || verifyServiceSid == null || verifyServiceSid.isBlank()) {
            throw new IllegalStateException(
                    "Twilio Verify is not configured. Set TWILIO_ACCOUNT_SID, "
                    + "TWILIO_AUTH_TOKEN and TWILIO_VERIFY_SERVICE_SID.");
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
