// Gets a polygon from the database using its ID.
window.getPolygonById = async function(id) {
    try {
        const response = await fetch(`/api/polygons/${id}`);

        if (!response.ok) {
            throw new Error("Could not retrieve polygon");
        }

        //to json
        const polygon = await response.json();

        //make earth positions
        const positions = Cesium.Cartesian3.fromDegreesArray(
            polygon.points
        );

        //give data
        return {
            id: polygon.id,
            positions: positions,
            height: polygon.height,
            type: polygon.type
        };

    } catch (error) {
        console.error("Error:", error);
        return null;
    }
};