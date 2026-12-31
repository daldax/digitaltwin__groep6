window.updatePolygonHeight = async function (id, newHeight) {

    try {
        // Update the polygon height in the database
        const response = await fetch(
            `api/polygons/${id}/height?height=${newHeight}`,
            {
                method: "PUT"
            }
        );

        if (!response.ok) {
            throw new Error("Could not update polygon");
        }

        //gets the updated polygon
        const polygon = await response.json();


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

    } catch (error) {
        console.error("Error updating polygon:", error);
    }
}