package Clinic.Booking.Service;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

import org.springframework.stereotype.Service;

@Service
public class MapsService {

    private final HttpClient httpClient = HttpClient.newBuilder()
            .followRedirects(HttpClient.Redirect.NORMAL)
            .build();


    public String getCoordinates(String mapsLink) {

        if (mapsLink == null || mapsLink.trim().isEmpty()) {

            System.out.println("Maps link is empty");

            return null;
        }


        try {

            System.out.println("=================================");
            System.out.println(
                    "Original Maps URL: " + mapsLink
            );


            /*
             * Create request
             */
            HttpRequest request =
                    HttpRequest.newBuilder()
                            .uri(URI.create(mapsLink))
                            .header(
                                    "User-Agent",
                                    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
                                    + "AppleWebKit/537.36 "
                                    + "(KHTML, like Gecko) "
                                    + "Chrome/120.0 Safari/537.36"
                            )
                            .GET()
                            .build();


            /*
             * Send request
             */
            HttpResponse<String> response =
                    httpClient.send(
                            request,
                            HttpResponse.BodyHandlers.ofString()
                    );


            /*
             * Get final URL after redirect
             */
            String finalUrl =
                    response.uri().toString();


            System.out.println(
                    "HTTP Status: " + response.statusCode()
            );

            System.out.println(
                    "Final Google Maps URL: " + finalUrl
            );


            /*
             * =====================================================
             * METHOD 1
             *
             * Google Maps short links commonly redirect to:
             *
             * /maps/search/12.219195,+79.656422
             *
             * Extract coordinates directly from the URL.
             * =====================================================
             */

            String coordinates =
                    extractSearchCoordinates(finalUrl);


            if (coordinates != null) {

                System.out.println(
                        "Coordinates found in search URL: "
                                + coordinates
                );

                System.out.println("=================================");

                return coordinates;
            }


            /*
             * =====================================================
             * METHOD 2
             *
             * Format:
             *
             * @12.219195,79.656422
             * =====================================================
             */

            coordinates =
                    extractAtCoordinates(finalUrl);


            if (coordinates != null) {

                System.out.println(
                        "Coordinates found in @ format: "
                                + coordinates
                );

                System.out.println("=================================");

                return coordinates;
            }


            /*
             * =====================================================
             * METHOD 3
             *
             * Format:
             *
             * !3d12.219195!4d79.656422
             * =====================================================
             */

            coordinates =
                    extract3d4dCoordinates(finalUrl);


            if (coordinates != null) {

                System.out.println(
                        "Coordinates found in !3d!4d format: "
                                + coordinates
                );

                System.out.println("=================================");

                return coordinates;
            }


            /*
             * =====================================================
             * METHOD 4
             *
             * Search response HTML.
             *
             * This is only a FALLBACK.
             *
             * We do NOT blindly accept [1,2] anymore.
             * =====================================================
             */

            coordinates =
                    extractCoordinatesFromHtml(
                            response.body()
                    );


            if (coordinates != null) {

                System.out.println(
                        "Coordinates found in response HTML: "
                                + coordinates
                );

                System.out.println("=================================");

                return coordinates;
            }


            /*
             * Nothing found
             */
            System.out.println(
                    "Coordinates not found"
            );

            System.out.println("=================================");

            return null;


        } catch (Exception e) {

            System.out.println(
                    "Error resolving Google Maps link"
            );

            e.printStackTrace();

            System.out.println("=================================");

            return null;
        }
    }


    /*
     * ============================================================
     * METHOD 1
     *
     * Extract from:
     *
     * https://www.google.com/maps/search/12.219195,+79.656422
     *
     * ============================================================
     */
    private String extractSearchCoordinates(String url) {

        if (url == null || url.isEmpty()) {
            return null;
        }


        Pattern pattern =
                Pattern.compile(
                        "/maps/search/"
                        + "(-?\\d+(?:\\.\\d+)?),"
                        + "\\+?"
                        + "(-?\\d+(?:\\.\\d+)?)"
                );


        Matcher matcher =
                pattern.matcher(url);


        if (matcher.find()) {

            String latitude =
                    matcher.group(1);

            String longitude =
                    matcher.group(2);


            if (isValidCoordinates(
                    latitude,
                    longitude)) {

                return latitude + "," + longitude;
            }
        }


        return null;
    }


    /*
     * ============================================================
     * METHOD 2
     *
     * Extract from:
     *
     * @12.219195,79.656422
     *
     * ============================================================
     */
    private String extractAtCoordinates(String url) {

        if (url == null || url.isEmpty()) {
            return null;
        }


        Pattern pattern =
                Pattern.compile(
                        "@(-?\\d+(?:\\.\\d+)?),"
                        + "(-?\\d+(?:\\.\\d+)?)"
                );


        Matcher matcher =
                pattern.matcher(url);


        if (matcher.find()) {

            String latitude =
                    matcher.group(1);

            String longitude =
                    matcher.group(2);


            if (isValidCoordinates(
                    latitude,
                    longitude)) {

                return latitude + "," + longitude;
            }
        }


        return null;
    }


    /*
     * ============================================================
     * METHOD 3
     *
     * Extract from:
     *
     * !3d12.219195!4d79.656422
     *
     * ============================================================
     */
    private String extract3d4dCoordinates(String url) {

        if (url == null || url.isEmpty()) {
            return null;
        }


        Pattern pattern =
                Pattern.compile(
                        "!3d(-?\\d+(?:\\.\\d+)?)"
                        + "!4d(-?\\d+(?:\\.\\d+)?)"
                );


        Matcher matcher =
                pattern.matcher(url);


        if (matcher.find()) {

            String latitude =
                    matcher.group(1);

            String longitude =
                    matcher.group(2);


            if (isValidCoordinates(
                    latitude,
                    longitude)) {

                return latitude + "," + longitude;
            }
        }


        return null;
    }


    /*
     * ============================================================
     * METHOD 4
     *
     * Fallback for response HTML.
     *
     * IMPORTANT:
     *
     * We don't use generic [number,number] extraction because
     * Google HTML contains many unrelated arrays such as [1,2].
     * ============================================================
     */
    private String extractCoordinatesFromHtml(
            String html) {

        if (html == null || html.isEmpty()) {
            return null;
        }


        /*
         * First try:
         *
         * @latitude,longitude
         */
        String coordinates =
                extractAtCoordinates(html);


        if (coordinates != null) {
            return coordinates;
        }


        /*
         * Then try:
         *
         * !3dlatitude!4dlongitude
         */
        coordinates =
                extract3d4dCoordinates(html);


        if (coordinates != null) {
            return coordinates;
        }


        return null;
    }


    /*
     * ============================================================
     * Validate latitude and longitude
     * ============================================================
     */
    private boolean isValidCoordinates(
            String latitude,
            String longitude) {

        try {

            double lat =
                    Double.parseDouble(latitude);

            double lon =
                    Double.parseDouble(longitude);


            /*
             * Latitude:
             * -90 to +90
             *
             * Longitude:
             * -180 to +180
             */
            return lat >= -90
                    && lat <= 90
                    && lon >= -180
                    && lon <= 180;


        } catch (NumberFormatException e) {

            return false;
        }
    }
}