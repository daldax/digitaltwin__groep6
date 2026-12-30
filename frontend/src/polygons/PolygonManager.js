import * as Cesium from "cesium";
import "cesium/Build/Cesium/Widgets/widgets.css";

window.Cesium = Cesium;

// Used to manage all polygons
// Specifically for any polygons that need calculations done on them
// for example the roads
class PolygonManager    {

    // This is the main makeroad function. it receives the total data
    //to do this we use a little trick as with a normal polygon it does this:
    // 1 -> 2 -> 3 -> 4 -> 1
    // see how point 4 connects to point 1? that is what messes up roads.
    // So what we do now if seperate the output of makeRoadPointToPoint.
    //
    // it outputs 1Left and 1Right (it already did this, thats what makes the road wide) but now we seperate the two.
    // this makes it so we now go:
    // 1Left -> 2Left -> 3Left - > 4Left (And then in reverse so its in order) -> 4Right -> 3Right -> 2Right -> 1Right -> 1Left
    makeRoad(positionData) {
        let result = [];

        // needed to close the loop proper
        let leftPositions = [];
        let rightPositions = [];

        for (let i = 0; i < (positionData.length - 1); i++) {

            let p1 = this.cartesianToLatLonForRoads(positionData[i]);
            let p2 = this.cartesianToLatLonForRoads(positionData[i + 1]);

            let newPositionDataInLatLon = this.makeRoadPointToPoint(p1, p2, 5);

            // Check whether the segment produced four corners
            // THIS IS NECESARRY
            // road break without this as it throws an error that crashes cesium
            // a non cartesian value can sneak in, and this is it's catcher
            if (newPositionDataInLatLon.length !== 4) {
                continue;
            }

            let newPositionData = newPositionDataInLatLon.map(this.latLonToCartesian);

            // Collect the left side in drawing order
            leftPositions.push(newPositionData[0]);
            leftPositions.push(newPositionData[1]);

            // Collect the right side in drawing order
            rightPositions.push(newPositionData[3]);
            rightPositions.push(newPositionData[2]);
        }

        // the dots adds each individual element of the lists
        // follow the left side forward, then right side backwards
        result = [
            ...leftPositions,
            ...rightPositions.reverse()
        ];


        return result;
    }

    // This is the point to point for the roads.
    // this takes the two last point (p1 and p2) and the width in meters
    // this this calculates the perpendicular line between the two points, expands a little in that direction (width meters), and then returns that
    makeRoadPointToPoint(p1, p2, widthMeters) {
        const lon1 = p1.lon;
        const lat1 = p1.lat;

        const lon2 = p2.lon;
        const lat2 = p2.lat;

        const lat = (lat1 + lat2) / 2 * Math.PI / 180;

        // Convert coordinates to approximate meters
        const dx = (lon2 - lon1) * 111320 * Math.cos(lat);
        const dy = (lat2 - lat1) * 111320;

        const length = Math.sqrt(dx * dx + dy * dy);

        if (length === 0) return [];

        // Calculate perpendicular offset in meters
        const offsetX = (-dy / length) * widthMeters / 2;
        const offsetY = (dx / length) * widthMeters / 2;

        // Convert meter offsets back to degrees
        const offsetLon = offsetX / (111320 * Math.cos(lat));
        const offsetLat = offsetY / 111320;

        return [
            [lon1 + offsetLon, lat1 + offsetLat],
            [lon2 + offsetLon, lat2 + offsetLat],
            [lon2 - offsetLon, lat2 - offsetLat],
            [lon1 - offsetLon, lat1 - offsetLat]
        ];
    }

    // Simple Longitude and Latitude to cartesian.
    // take [longitude, latitude] as input and gives it back the same way but in cartesian.
    latLonToCartesian(Points) {
        const [longitude, latitude] = Points;

        return Cesium.Cartesian3.fromDegrees(longitude, latitude);
    }

    // the normal cartesiatolatlon doesnt work for the roads, and so this one was made
    cartesianToLatLonForRoads(cartesian) {
        const cartographic = Cesium.Cartographic.fromCartesian(cartesian);

        if (!cartographic) return null;

        return {
            lat: Cesium.Math.toDegrees(cartographic.latitude),
            lon: Cesium.Math.toDegrees(cartographic.longitude)
        };
    }

    //This function gets the minimum height corresponding to a certain polygon type.
    //It requires the type to be given to it. this refers to types such as "Vrijstaand huis", "Bedrijfsgebouw" , etc.
    //The return is a simple int. when the type is not found it returns 1.
    //The minimum height is how tall the polygon must atleast be.
    //Note that the minimum height must ALWAYS be atleast 1.
    //Otherwise, polygons gotten from the database can 'fall' below the spoordok gray polygon that is worked on.
    getMinimumHeight(type) {
        switch (type) {
            case "Vrijstaand huis":
            case "Rijtjeswoning":
            case "Appartement":
            case "Bedrijfsgebouw":
                return 10;

            case "Park/groen":
            case "Wegen":
                return 1;

            case "Parkeerplaatsen":
            case "Parkeerplaatsen overdekt":
                return 3;

            default:
                return 1;
        }
    }

    //This function gets the color corresponding to a certain polygon type.
    //It requires the type to be given to it. this refers to types such as "Vrijstaand huis", "Bedrijfsgebouw" , etc.
    //The return is a Cesium.Color. when the type is not found it returns Cesium.Color.WHITE.
    getColorByType(type) {
        switch (type) {
            case "Vrijstaand huis":
                return Cesium.Color.CORAL

            case "Rijtjeswoning":
                return Cesium.Color.BROWN

            case "Appartement":
                return Cesium.Color.RED;

            case "Bedrijfsgebouw":
                return Cesium.Color.BLUE;

            case "Park/groen":
                return Cesium.Color.GREEN;

            case "Wegen":
                return Cesium.Color.GRAY;

            case "Parkeerplaatsen":
                return Cesium.Color.BEIGE

            case "Parkeerplaatsen overdekt":
                return Cesium.Color.YELLOW;

            default:
                return Cesium.Color.WHITE;
        }
    }
}

export { PolygonManager };