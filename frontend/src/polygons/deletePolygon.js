//deletes a polygon from the database using it's id
window.deletePolygon = function (id) {


    console.log("Deleting polygon with ID:", id);

    //sends a delete request
    return fetch(`/api/polygons/${id}`, {
        method: "DELETE"
    })
        //handles the response
        .then(response => {
            if (!response.ok) {
                throw new Error("Could not delete polygon");
            }
            //it was succesfull
            return true;
        });
};