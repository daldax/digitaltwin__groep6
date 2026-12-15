//Gets polygons from the database. it gives back an array of the polygons
window.getPolygons = async function() {
    try {

        // get request to get polygons
        const response = await fetch("http://localhost:8080/api/polygons");

        // check if successful
        if (!response.ok) {
            throw new Error("Could not retrieve polygons");
        }

        // make it from JSON into a js array
        const polygons = await response.json();

        // loop through all polygons in order to get them into a format cesium can use.
        return polygons.map(polygon => {

            // convert to earth positions for cesium
            const positions = Cesium.Cartesian3.fromDegreesArray(
                polygon.points
            );

            // return an object containing polygon info
            return {
                id: polygon.id,
                positions: positions,
                height: polygon.height,
                type: polygon.type
            };
        });

    } catch (error) {
        console.error("Error:", error);
        return [];
    }
};