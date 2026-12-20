import * as Cesium from "cesium";
import "cesium/Build/Cesium/Widgets/widgets.css";
import "./components/spring-boot-tester/spring-boot-tester.js";
import "./components/tailwind-showcase/tailwind-showcase.js";
window.Cesium = Cesium;
window.onload = setup;


var measure;
var viewer;

function setup() {

    const west = 5.798212900532118;
    const south = 53.19304584690279;
    const east = 5.798212900532118;
    const north = 53.19304584690279;

    var rectangle = Cesium.Rectangle.fromDegrees(west, south, east, north);

    Cesium.Camera.DEFAULT_VIEW_FACTOR = 0.0005;
    Cesium.Camera.DEFAULT_VIEW_RECTANGLE = rectangle;

    //Verwijderd Cesium Ion credit
    //Als je hun systemen niet gebruikt kun je dit verwijderen
    //viewer.creditDisplay.removeStaticCredit(Cesium.CreditDisplay._cesiumCredit);

    const osm = new Cesium.OpenStreetMapImageryProvider({
        url: 'https://tile.openstreetmap.org/'
    });

    viewer = new Cesium.Viewer("cesiumContainer", {
        baseLayerPicker: false,
        imageryProvider: false,
        infoBox: false,
        selectionIndicator: false,
        shadows: true,
        shouldAnimate: true,
    });

    viewer.imageryLayers.removeAll();
    viewer.imageryLayers.addImageryProvider(osm);

    //Improves tile quality
    viewer.scene.globe.maximumScreenSpaceError = 1;

    // Gets stuff out of the database for polygons
    getDatabaseInfo().then(r => {} );

    // console.log(viewer.scene.globe.maximumScreenSpaceError);

    const condo1 = createBox(200, 300, 50, 40, 70, 0, "/demo_stuff/building_tex.jpg");
    measure = createBox(0, 0, 3, 3, 30, 0, Cesium.Color.RED);

    var carX = 230;
    var carY = 78;

    const car = createBox(carX, carY, 5, 2, 1.5, 0, Cesium.Color.BLUE);

    function moveCar() {
        carX++;
        carY += 0.35;
        moveEntity(car, carX, carY);
        setTimeout(() => {
            moveCar();
        }, 150);
    }

    moveCar();

    createPolygonFromXYs([
        [250, 72], //linksonder-onder
        [230, 85], //linksonder-boven
        [510, 185], //midden-links-boven
        [520, 175] //midden-links-onder
    ], Cesium.Color.WHITE);

    const redPolygon = viewer.entities.add({
        name: "Spoordok",
        polygon: {
            hierarchy: Cesium.Cartesian3.fromDegreesArray([
                5.787759928698073, 53.197831145908,
                5.789123554275904, 53.19763995957844,
                5.788934967759822, 53.19602353198474,
                5.776937964005922, 53.194528716741345,
                5.774587885853288, 53.196901277127026,
                5.774703939093954, 53.1976225789762,
                5.786410809746187, 53.19704032421097,
            ]),
            material: Cesium.Color.LIGHTGRAY,
        },
    });

    createModel("/demo_stuff/Cesium_Man.glb", latlonFromXY(220, 70), 0);

    createModel("/demo_stuff/strange_building.glb", latlonFromXY(240, 70), 0);

    setupInputActions();


}

// called upon startup. This function places all the objects that have been previously made onto the map.
async function getDatabaseInfo() {
    const polygons = await getPolygons();
    for (let polygon of polygons) {
        shapeFromDatabase(polygon)
    }
}

// This is the drawing function from the database
// this is called for all objects in the database and draws them.
// it gets the polygon object on which it can get the type, position and height
function shapeFromDatabase(polygon) {
    let shape;

    // gets all the required info out of the polygon object
    const type = polygon.type;
    const color = getColorByType(type);

    shape = viewer.entities.add({
        polygon: {
            hierarchy: new Cesium.PolygonHierarchy(polygon.positions),
            material: color.withAlpha(0.7),
            height: 0,
            extrudedHeight: polygon.height
        },
    });
    return shape;
}

function createPoint(worldPosition) {
    const point = viewer.entities.add({
        position: worldPosition,
        point: {
            color: Cesium.Color.BLUE,
            pixelSize: 5,
            heightReference: Cesium.HeightReference.CLAMP_TO_GROUND,
        },
    });
    return point;
}

let drawingMode = "polygon"; //Deze kun je aanpassen als je een GUI-element hiervoor maakt.

// This draws a shape
// Not the database version, this is for user drawing
function drawShape(positionData) {
    const type = window.selectedObjectType;

    const color = getColorByType(type);
    const minimumHeight = getMinimumHeight(type);

    // Keep dynamic positions dynamic.
    // For static shapes, use the supplied positions.
    // it checks wether positionData is a Cesium.callback property
    // if its not it goes to the next thing.
    // there it asks if positionData is already an cesium.polygonHierarchy
    //if no, it makes it one
    let hierarchy;
    if (positionData instanceof Cesium.CallbackProperty) {
        hierarchy = positionData;
    } else if (positionData instanceof Cesium.PolygonHierarchy) {
        hierarchy = positionData;
    } else {
        hierarchy = new Cesium.PolygonHierarchy(positionData);
    }

    return viewer.entities.add({
        polygon: {
            hierarchy: hierarchy,
            material: color.withAlpha(0.7),
            height: 0,
            extrudedHeight: minimumHeight
        }
    });
}

// This is the main makeroad function. it receives the total data
//to do this we use a little trick as with a normal polygon it does this:
// 1 -> 2 -> 3 -> 4 -> 1
// see how point 4 connects to point 1? that is what messes up roads.
// So what we do now if seperate the output of makeRoadPointToPoint.
//
// it outputs 1Left and 1Right (it already did this, thats what makes the road wide) but now we seperate the two.
// this makes it so we now go:
// 1Left -> 2Left -> 3Left - > 4Left (And then in reverse so its in order) -> 4Right -> 3Right -> 2Right -> 1Right -> 1Left
function makeRoad(positionData) {
    let result = [];

    // needed to close the loop proper
    let leftPositions = [];
    let rightPositions = [];

    for (let i = 0; i < (positionData.length - 1); i++) {

        let p1 = cartesianToLatLonForRoads(positionData[i]);
        let p2 = cartesianToLatLonForRoads(positionData[i + 1]);

        let newPositionDataInLatLon = makeRoadPointToPoint(p1, p2, 5);

        // Check whether the segment produced four corners
        // THIS IS NECESARRY
        // road break without this as it throws an error that crashes cesium
        // a non cartesian value can sneak in, and this is it's catcher
        if (newPositionDataInLatLon.length !== 4) {
            continue;
        }

        let newPositionData = newPositionDataInLatLon.map(latLonToCartesian);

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
function makeRoadPointToPoint(p1, p2, widthMeters) {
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
function latLonToCartesian(Points) {
    const [longitude, latitude] = Points;

    return Cesium.Cartesian3.fromDegrees(longitude, latitude);
}

// the normal cartesiatolatlon doesnt work for the roads, and so this one was made
function cartesianToLatLonForRoads(cartesian) {
    const cartographic =
        Cesium.Cartographic.fromCartesian(cartesian);

    if (!cartographic) return null;

    return {
        lat: Cesium.Math.toDegrees(cartographic.latitude),
        lon: Cesium.Math.toDegrees(cartographic.longitude)
    };
}

function setupInputActions() {
    viewer.cesiumWidget.screenSpaceEventHandler.removeInputAction(
        Cesium.ScreenSpaceEventType.LEFT_DOUBLE_CLICK,
    );

    //Deze variabelen worden binnen deze functie gedeclareerd. Dit is vreemd, want je zou zeggen dat
    //wanneer de functie voorbij is, de variabelen uit het geheugen worden verwijderd. Dit is in dit
    //geval niet zo, omdat de variabelen worden gebruikt in de inline functies hieronder. Daardoor
    //blijven ze bestaan. Op zich is dit handig, omdat de variabelen nu niet vanuit de globale
    //scope bereikbaar zijn. Wel moet je letten op leesbaarheid. Soms is het handiger om de variabelen
    //wel globaal te zetten.
    let activeShapePoints = [];
    let activeShape;
    let floatingPoint;

    const handler = new Cesium.ScreenSpaceEventHandler(viewer.canvas);

    handler.setInputAction(function (event) {
        // We use `viewer.scene.globe.pick here instead of `viewer.camera.pickEllipsoid` so that
        // we get the correct point when mousing over terrain.
        const ray = viewer.camera.getPickRay(event.position);
        const earthPosition = viewer.scene.globe.pick(ray, viewer.scene);
        // `earthPosition` will be undefined if our mouse is not over the globe.
        if (Cesium.defined(earthPosition)) {
            if (activeShapePoints.length === 0) {
                floatingPoint = createPoint(earthPosition);
                activeShapePoints.push(earthPosition);
                activeShapePoints.push(earthPosition);
                const dynamicPositions = new Cesium.CallbackProperty(function () {

                    // Dynamic road preview
                    if (window.selectedObjectType === "Wegen") {
                        const roadPositions = makeRoad(activeShapePoints);

                        return new Cesium.PolygonHierarchy(roadPositions);
                    }

                    if (drawingMode === "polygon") {
                        return new Cesium.PolygonHierarchy(activeShapePoints);
                    }
                    return activeShapePoints;
                }, false);
                activeShape = drawShape(dynamicPositions);
            } else {
                // Replace the floating point with a fixed point
                activeShapePoints.pop();
                activeShapePoints.push(earthPosition)

                activeShapePoints.push(earthPosition);
                createPoint(earthPosition);
            }
        }
    }, Cesium.ScreenSpaceEventType.LEFT_CLICK);

    // Set an action for when the left mouse button is clicked while holding the CTRL key
    handler.setInputAction(function (event) {
        var pickedObject = viewer.scene.pick(event.position); // For hover effect
        if (Cesium.defined(pickedObject)) {
            const entity = viewer.entities.getById(pickedObject.id.id);
            // entity.polygon.material.color = Cesium.Color.YELLOW;
            create3DObject(entity, 20);
            console.log(entity);
            // Optionally, highlight the polygon or show any other UI feedback
        }
    }, Cesium.ScreenSpaceEventType.LEFT_CLICK, Cesium.KeyboardEventModifier.CTRL);

    handler.setInputAction(function (event) {
        if (Cesium.defined(floatingPoint)) {
            const ray = viewer.camera.getPickRay(event.endPosition);
            const newPosition = viewer.scene.globe.pick(ray, viewer.scene);
            if (Cesium.defined(newPosition)) {
                floatingPoint.position.setValue(newPosition);
                activeShapePoints.pop();
                activeShapePoints.push(newPosition);
            }
        }
    }, Cesium.ScreenSpaceEventType.MOUSE_MOVE);

    /*
     This function converts a dynamically drawn shape into a static shape.
     It removes the dynamic drawing, redraws the shape as a static polygon
     and saves its coordinates to the database through the Spring Boot backend.
     The saved polygon can then be loaded again when the application starts.
     Uses:
     activeShape;         The currently drawn dynamic shape.
     activeShapePoints;   Array containing the positions of the polygon,
                          including the temporary position of the cursor.
     floatingPoint;       The small visual point that follows the cursor while drawing.
     viewer;              The Cesium viewer used to display and manage entities.

     Stops execution if there is no active shape or if the shape
     does not contain enough points to form a polygon.
     */
    function terminateShape() {

        //This checks if there even is a shape to redraw and whether that object even is 3d.
        //If it has less than 3 sides it's just a line.
        if (!activeShape || activeShapePoints.length < 2) {
            return;
        }

        /*
         Gets the selected polygon type.
         Examples of polygon types:
         "Vrijstaand huis"
         "Bedrijfsgebouw"
         */
        const type = window.selectedObjectType;

        /*
         Gets the minimum required height for the selected polygon type.
         The minimum height determines how tall the polygon must be.
         It must ALWAYS be at least 1.
         */
        const minimumHeight = getMinimumHeight(type)

        //This is where the cursor currently is, and so it does not belong to the final shape.
        activeShapePoints.pop();

        /*
         Creates a shallow copy of the polygon's positions.
         The operator (...) copies the elements of activeShapePoints
         into a new array.
         */
        let finalPositions = [...activeShapePoints];

        // Only generate the road when drawing is finished.
        if (type === "Wegen") {
            finalPositions = makeRoad(finalPositions);
        }

        // Remove the dynamic drawing
        viewer.entities.remove(activeShape);

        // final static polygon
        const finalShape = drawShape(
            new Cesium.PolygonHierarchy(finalPositions)
        );

        // Send coordinates to Spring Boot.
        // If it succeeds it logs that its saved.
        //If it fails it gives the error message.
        savePolygon(finalPositions, minimumHeight)
            .then(data => console.log("Polygon saved!", data))
            .catch(error => console.error("Save failed:", error));


        // removes the little ball around the cursor if it's there.
        // it does this to signal to the user they currently aren't drawing anymore
        if (floatingPoint) {
            viewer.entities.remove(floatingPoint);
        }

        //Sets all variables back to standard.
        floatingPoint = undefined;
        activeShape = undefined;
        activeShapePoints = [];
    }
    handler.setInputAction(function (event) {
        terminateShape();
    }, Cesium.ScreenSpaceEventType.RIGHT_CLICK);
}

// x = verplaatsing in meters noord (+) / zuid (-)
// y = verplaatsing in meters oost (+) / west (-)
// top_right_lat = referentie-latitude (graden)
// top_left_lon = referentie-longitude (graden)

const top_right_lat = 5.77465380114684;
const top_left_lon = 53.194528716741345;

function latlonFromXY(xMeters, yMeters) {
    // gemiddelde meters per graad latitude ~111320
    const metersPerDegLat = 111320.0;

    // bereken nieuwe latitude (in graden)
    const newLat = top_right_lat + (xMeters / metersPerDegLat);

    // meters per graad longitude = ~111320 * cos(latitude_in_radians)
    const latRad = newLat * Math.PI / 180.0;
    const metersPerDegLon = 111320.0 * Math.cos(latRad);

    // voorkom deling door 0 vlak bij polen
    const newLon = top_left_lon + (yMeters / (metersPerDegLon || 1e-9));

    return { lat: newLat, lon: newLon };
}

var _box = 1;

//Color kan ook een pad zijn naar een afbeelding
//Let wel op dat afbeeldingen niet via UV-mapping gaan, en dat de afbeelding
//dus op elk vlak herhaald zal worden. Dit ziet er niet super uit.
//De oplossing is om een eigen model te maken met textures. Dit kan vrij
//simpel via Blender. Zie de volgende tutorial: https://www.youtube.com/watch?v=mURA2g1rOSc
function createBox(x, y, width, depth, height, rotation, color) {
    const cords = latlonFromXY(x, y);
    return createBoxLatLon(cords, width, depth, height, rotation, color);
}

function createBoxLatLon(cords, width, depth, height, rotation, color) {
    return viewer.entities.add({
        name: "Box_" + _box++,
        position: Cesium.Cartesian3.fromDegrees(cords.lat, cords.lon, height / 2.0),
        box: {
            dimensions: new Cesium.Cartesian3(width, depth, height),
            material: color
        }
    });
}

function createBoxXYZ(position, width, depth, height, rotation, color) {
    return viewer.entities.add({
        name: "Box_" + _box++,
        position: position,
        box: {
            dimensions: new Cesium.Cartesian3(width, depth, height),
            material: color,
            heightReference: Cesium.HeightReference.CLAMP_TO_GROUND //IMPORTANT
        }
    });
}

function moveEntity(entity, x, y) {
    const cords = latlonFromXY(x, y);
    entity.position = Cesium.Cartesian3.fromDegrees(cords.lat, cords.lon, entity.box.dimensions._value.z);
}

var _polygon = 1;

function createPolygonFromXYs(xyArray, color) {
    var degreeArray = [];
    xyArray.forEach(element => {
        const cords = latlonFromXY(element[0], element[1]);
        degreeArray.push(cords.lat);
        degreeArray.push(cords.lon);
    });

    const redPolygon = viewer.entities.add({
        name: "Polygon_" + _polygon++,
        polygon: {
            hierarchy: Cesium.Cartesian3.fromDegreesArray(degreeArray),
            material: color,
        },
    });
}

//Werkt alleen met glTF modellen!
//Als je OBJ-modellen wilt laden, moet je ze eerst naar glTF converten. Dit kan met Blender,
//maar ook via de volgende tool van Cesium: https://github.com/CesiumGS/obj2gltf
//!Let op bij gebruik van Blender! 3D-modellen die als .blend bestand worden opgeslagen kunnen
//embedded Python-code bevatten. Pas op dat dit niet tijdens het openen automatisch uitgevoerd
//wordt, want dit is een bekende attack vector voor exploits, etc.
function createModel(url, position, height) {

    const full_position = Cesium.Cartesian3.fromDegrees(
        position.lat,
        position.lon,
        height
    );

    const heading = Cesium.Math.toRadians(135);
    const pitch = 0;
    const roll = 0;
    const hpr = new Cesium.HeadingPitchRoll(heading, pitch, roll);
    const orientation = Cesium.Transforms.headingPitchRollQuaternion(
        full_position,
        hpr,
    );

    const entity = viewer.entities.add({
        name: url,
        position: full_position,
        orientation: orientation,
        model: {
            uri: url,
            minimumPixelSize: 128,
            maximumScale: 1,
        },
    });
    viewer.trackedEntity = entity;
}

// Function to convert Cartesian coordinates to latitude and longitude
function cartesianToLatLon(cartesianPosition) {
    const cartographic = Cesium.Cartographic.fromCartesian(cartesianPosition);
    // Convert radians to degrees
    const lon = cartographic.longitude;
    const lat = cartographic.latitude;

    return { lat, lon };
}

// Define grid size
const gridSize = 1.1; // Adjust this to your desired grid size

// Function to snap coordinates to the grid
function snapToGrid(position) {
    const snappedX = Math.round(position.x / gridSize) * gridSize;
    const snappedZ = Math.round(position.z / gridSize) * gridSize;

    return new Cesium.Cartesian3(snappedX, position.y, snappedZ);
}

function handleMouseClick(event) {
    const mousePosition = new Cesium.Cartesian2(event.clientX, event.clientY);
    //const ray = viewer.camera.getPickRay(mousePosition);
    const hitPosition = viewer.scene.pickPosition(mousePosition);

    // Check if the ray intersects the globe
    if (hitPosition) {
        var snappedPosition = snapToGrid(hitPosition);

        createBoxXYZ(snappedPosition, 1, 1, 1, 0, Cesium.Color.RED);
    }
}

function create3DObject(basePolygon, height) {
    if (basePolygon.polygon.extrudedHeight == undefined) {
        basePolygon.polygon.extrudedHeight = height;
    }

    //Deze extrudedHeight komt heel goed van pas
    basePolygon.polygon.extrudedHeight *= 1.5;
}

//This function gets the minimum height corresponding to a certain polygon type.
//It requires the type to be given to it. this refers to types such as "Vrijstaand huis", "Bedrijfsgebouw" , etc.
//The return is a simple int. when the type is not found it returns 1.
//The minimum height is how tall the polygon must atleast be.
//Note that the minimum height must ALWAYS be atleast 1.
//Otherwise, polygons gotten from the database can 'fall' below the spoordok gray polygon that is worked on.
function getMinimumHeight(type) {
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
function getColorByType(type) {
    switch (type) {
        case "Vrijstaand huis":
        case "Rijtjeswoning":
        case "Appartement":
            return Cesium.Color.RED;

        case "Bedrijfsgebouw":
            return Cesium.Color.BLUE;

        case "Park/groen":
            return Cesium.Color.GREEN;

        case "Wegen":
            return Cesium.Color.GRAY;

        case "Parkeerplaatsen":
        case "Parkeerplaatsen overdekt":
            return Cesium.Color.YELLOW;

        default:
            return Cesium.Color.WHITE;
    }
}