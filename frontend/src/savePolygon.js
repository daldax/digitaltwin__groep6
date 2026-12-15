// saves a polygon to the database
// it uses the positions of the polygon and its height
window.savePolygon = function (positions, height) {

    // This is to save polygon coordinates
    const points = [];

    // loop through all the positions in the ppolygon
    positions.forEach(position => {

        // makes it the earth coordinates
        const cartographic =
            window.Cesium.Cartographic.fromCartesian(position);

        // changes it to degrees
        const longitude =
            window.Cesium.Math.toDegrees(cartographic.longitude);

        // changes it to degrees
        const latitude =
            window.Cesium.Math.toDegrees(cartographic.latitude);

        // add the points to the array
        points.push(longitude);
        points.push(latitude);
    });

    // makes an JSON? I think? It makes an object that can be send to the backend.
    const polygonData = {
        points: points,
        height: height,
        type: window.selectedObjectType
    };

    // a POST request to the backend to save the polygon
    return fetch("http://localhost:8080/api/polygons", {
        method: "POST",
        // makes the backend know it's a JSON
        headers: {
            "Content-Type": "application/json"
        },
        //Makes it a JSON
        body: JSON.stringify(polygonData)
    })

        //Handles the response
        .then(response => {
            if (!response.ok) {
                throw new Error("Could not save polygon");
            }
            return response.json();
        });
}