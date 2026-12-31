//this takes care of overlap between two polygons

//gets the polygon coordinates and converts them to 2D coordinates.
function getPolygonCoordinates(entity, viewer) {

    //needed to get the current structure
    const hierarchy = entity.polygon.hierarchy.getValue(
        //this is to get what it is NOW, in order to support dynamics
        viewer.clock.currentTime
    );

    const coordinates = hierarchy.positions.map(position => {
        const cartographic = Cesium.Cartographic.fromCartesian(position);

        return {
            x: Cesium.Math.toDegrees(cartographic.longitude),
            y: Cesium.Math.toDegrees(cartographic.latitude)
        };
    });
    return coordinates;
}

//see if it intersects using hella maths
// a and b are a line
// c and d are another line
//from there it sees if the lines cross eachother, if so there is overlap
function partsIntersect(a, b, c, d) {

    // a very small margin to allow a little bit of overlap and account for small errors
    const margin = 0.000000001;

    //this gives the cross product (note, it is in two dimensions but thats fine for our purposes)
    //this is used to see which side point r is
    //a quick sketch:
    //           p
    //          /
    //   r?    /
    //        /     r?
    //       /
    //      q
    //the line is pq (so p to q)
    // this checks if r is on the left, or the right
    function orientation(p, q, r) {
        return (q.x - p.x) * (r.y - p.y) -
            (q.y - p.y) * (r.x - p.x);
    }

    //this is to handle edge cases. it looks if a point lies directly on a line
    function onSegment(p, q, r) {
        return (
            q.x >= Math.min(p.x, r.x) - margin &&
            q.x <= Math.max(p.x, r.x) + margin &&
            q.y >= Math.min(p.y, r.y) - margin &&
            q.y <= Math.max(p.y, r.y) + margin
        );
    }

    // check all the orientations
    //so for 01 it looks on which side c is of line ab
    const o1 = orientation(a, b, c);
    const o2 = orientation(a, b, d);
    const o3 = orientation(c, d, a);
    const o4 = orientation(c, d, b);

    //this sees if the endpoints are on the opposite sides of the line
    //so like if line ab is a thing and point a starts on the left of cd and b is on the right of cd then it has to cross.
    if (
        ((o1 > margin && o2 < -margin) || (o1 < -margin && o2 > margin)) &&
        ((o3 > margin && o4 < -margin) || (o3 < -margin && o4 > margin))
    ) {
        return true;
    }

    //this handles edge cases
    //basically the points lie directly on eachother, which wouldnt trigger crossing, but would still touch
    if (Math.abs(o1) <= margin && onSegment(a, c, b)) return true;
    if (Math.abs(o2) <= margin && onSegment(a, d, b)) return true;
    if (Math.abs(o3) <= margin && onSegment(c, a, d)) return true;
    if (Math.abs(o4) <= margin && onSegment(c, b, d)) return true;

    return false;
}


//see if a point is in another polygon
function pointInPolygon(point, polygon) {
    let inside = false;

    for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
        const a = polygon[i];
        const b = polygon[j];

        const intersects =((a.y > point.y) !== (b.y > point.y)) && (point.x < (b.x - a.x) * (point.y - a.y) /(b.y - a.y) + a.x);

        if (intersects) {
            inside = !inside;
        }
    }

    return inside;
}


//sees if two polygons overlap
function polygonsOverlap(entity1, entity2, viewer) {
    const coords1 = getPolygonCoordinates(entity1, viewer);
    const coords2 = getPolygonCoordinates(entity2, viewer);

    //make sure they are actually polygons
    if (coords1.length < 3 || coords2.length < 3) {
        return false;
    }

    //see if edges touch
    for (let i = 0; i < coords1.length; i++) {
        const a = coords1[i];
        const b = coords1[(i + 1) % coords1.length];

        for (let j = 0; j < coords2.length; j++) {
            const c = coords2[j];
            const d = coords2[(j + 1) % coords2.length];

            if (partsIntersect(a, b, c, d)) {
                return true;
            }
        }
    }

    //see if a polygon is inside another.
    if (pointInPolygon(coords1[0], coords2)) {
        return true;
    }

    if (pointInPolygon(coords2[0], coords1)) {
        return true;
    }

    return false;
}


//Sees if a polygon already exists in a location.
//it does this by cycling through all the polygons in the viewer.
//DOES NOT CHECK FOR THE SPOORDOK POLYGON
//returns true when it shares space with antoher polygon
export function overlapDetector(newPolygon, viewer) {
    const entities = viewer.entities.values;

    for (const entity of entities) {
        //checks if it is an actual entity, if its the new polygon itself, or if its the main polygon we draw on
        if (!entity.polygon || entity === newPolygon || entity.name == "Spoordok") {
            continue;
        }
        if (polygonsOverlap(newPolygon, entity, viewer)) {
            return true;
        }
    }

    return false;
}

//checks if something is drawn in spoordok. returns true if thats the case
//this checks if its entirely in there
export function inSpoordok(newPolygon, viewer) {
    const entities = viewer.entities.values;

    //find spoordok
    const spoordok = entities.find(entity =>
        entity.polygon && entity.name === "Spoordok"
    );

    //get all the locations
    const newCoords = getPolygonCoordinates(newPolygon, viewer);
    const spoordokCoords = getPolygonCoordinates(spoordok, viewer)

    //check if each point of the new polygon is in spoordok
    for (const point of newCoords) {
        if (!pointInPolygon(point, spoordokCoords)) {
            return false;
        }
    }

    return true;
}
