import * as Cesium from "cesium";
import "cesium/Build/Cesium/Widgets/widgets.css";
import { PolygonManager } from './polygons/PolygonManager.js';
import "./components/sidebar/SideBar.js";
import "./components/statistieken/StatistiekenPaneel.js";
import "./components/Buildings/TemporaryBuildingSidebarSection.js";
import "./components/Buildings/BuildingOverlay.js";
import "./components/Buildings/BuildingCancel.js";
import "./components/Buildings/BuildingDetails.js";
import "./components/Buildings/PolygonOverlay.js";
import { getPolygonById} from "./polygons/getPolygonById.js";
import { deletePolygon} from "./polygons/deletePolygon.js";
import { getPolygons} from "./polygons/getPolygons.js";
import { savePolygon} from "./polygons/savePolygon.js";
import { updatePolygonHeight} from "./polygons/updatePolygonHeight.js";
import { overlapDetector, inSpoordok} from "./polygons/overlapDetector.js";

window.Cesium = Cesium;
window.onload = setup;

var measure;
var viewer;

const polygonManager = new PolygonManager(Cesium);

//these are needed up here for the cancel button
let activeShapePoints = [];
let activeShape;
let floatingPoint;

//this saves all the world point (the blue dots)
const createdPoints = [];

//initializes the selectedBuilding so that the user starts of drawing of this type
let selectedBuilding = "";
let height = 10;

//needed to select polygons
let polygonId = 0;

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
        // added these to remove more of the "useless" cesium ui
        geocoder: false,
        homeButton: false,
        sceneModePicker: false,
        navigationHelpButton: false,
        animation: false,
        timeline: false,
        fullscreenButton: false,
    });

    viewer.imageryLayers.removeAll();
    viewer.imageryLayers.addImageryProvider(osm);

    //Improves tile quality
    viewer.scene.globe.maximumScreenSpaceError = 1;

    // Gets stuff out of the database for polygons
    getDatabaseInfo().then(r => {} );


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
    const color = polygonManager.getColorByType(type);
    const id = polygon.id;

    shape = viewer.entities.add({
        id: id,
        polygon: {
            hierarchy: new Cesium.PolygonHierarchy(polygon.positions),
            material: color.withAlpha(0.7),
            height: 0,
            extrudedHeight: polygon.height
        },
    });
    return shape;
}

// Makes the blue dots where a user presses
function createPoint(worldPosition) {
    const point = viewer.entities.add({
        position: worldPosition,
        point: {
            color: Cesium.Color.BLUE,
            pixelSize: 5,
            heightReference: Cesium.HeightReference.CLAMP_TO_GROUND,
        },
    });

    createdPoints.push(point);
    return point;
}

// removes all blue dots
function removeAllPoints() {
    createdPoints.forEach(point => {
        viewer.entities.remove(point);
    });

    createdPoints.length = 0;
}

let drawingMode = "polygon"; //Deze kun je aanpassen als je een GUI-element hiervoor maakt.

// This draws a shape
// Not the database version, this is for user drawing
function drawShape(positionData, polygonId = undefined) {
    const type = selectedBuilding;
    const color = polygonManager.getColorByType(type);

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
        id: polygonId,
        polygon: {
            hierarchy: hierarchy,
            material: color.withAlpha(0.7),
            height: 0,
            extrudedHeight: height
        }
    });
}

function setupInputActions() {
    viewer.cesiumWidget.screenSpaceEventHandler.removeInputAction(
        Cesium.ScreenSpaceEventType.LEFT_DOUBLE_CLICK,
    );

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
                    if (selectedBuilding === "Wegen") {
                        const roadPositions = polygonManager.makeRoad(activeShapePoints);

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
        //the picked object
        const pickedObject = viewer.scene.pick(event.position);

        //if something gets clicked
        if (Cesium.defined(pickedObject) && pickedObject.id) {
            const entity = pickedObject.id;
            const id = entity.id;
            handleGetById(id);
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
        const type = selectedBuilding;

        /*
         Gets the minimum required height for the selected polygon type.
         The minimum height determines how tall the polygon must be.
         It must ALWAYS be at least 1.
         */
        const Height = height;

        //This is where the cursor currently is, and so it does not belong to the final shape.
        const last = activeShapePoints.pop();

        /*
         Creates a shallow copy of the polygon's positions.
         The operator (...) copies the elements of activeShapePoints
         into a new array.
         */
        let finalPositions = [...activeShapePoints];

        // Only generate the road when drawing is finished.
        if (type === "Wegen") {
            finalPositions = polygonManager.makeRoad(finalPositions);
        }

        //only allows building in spoordok
        const inSpoordokArea = inSpoordok(activeShape, viewer)
        if(!inSpoordokArea) {
            activeShapePoints.push(last);
            return;
        }

        //checks if something is already there
        const occupied = overlapDetector(activeShape, viewer);
        if (occupied) {
            activeShapePoints.push(last);
            return;
        }

        // Remove the dynamic drawing
        viewer.entities.remove(activeShape);

        // Send coordinates to Spring Boot.
        // If it succeeds it logs that its saved. Sends the id here
        //If it fails it gives the error message.
        savePolygon(finalPositions, Height, selectedBuilding)
            .then(data => {
                console.log("Polygon saved!", data);
                //get id from database
                const polygonId = data.id;
                //make final static shape
                const finalShape = drawShape(
                    new Cesium.PolygonHierarchy(finalPositions),
                    polygonId
                );

            })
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
        removeAllPoints();
    }
    handler.setInputAction(function (event) {
        terminateShape();
    }, Cesium.ScreenSpaceEventType.RIGHT_CLICK);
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

async function handleGetById(id) {
    const polygon = await getPolygonById(id);
    const overlay = document.querySelector("polygon-overlay");

    overlay.setPolygon(polygon);
}

async function handleHeightCommit(id, height){
    const polygon = await updatePolygonHeight(id, height)

    shapeFromDatabase(polygon);
}

// this listens to the building panel to see what type is selected
document.addEventListener("building-selected", (event) => {
    selectedBuilding = event.detail.id;
});

// this listens to the cancel button
document.addEventListener("building-cancelled", (event) => {

    // these two are needed here to manually stop the dynamic drawing.
    if (activeShape) {
        viewer.entities.remove(activeShape);
    }

    if (floatingPoint) {
        viewer.entities.remove(floatingPoint);
    }

    floatingPoint = undefined;
    activeShape = undefined;
    activeShapePoints = [];
    removeAllPoints();
});

document.addEventListener("height-changed", (event) => {
    height = event.detail.height;

    // this bit is to update the currently drawn polygon
    if (activeShape && activeShape.polygon) {
        activeShape.polygon.extrudedHeight = height;
    }
});

// height commit
document.addEventListener("commit-building-height", (event) => {

    const height = event.detail.height;
    const id = event.detail.id

    //gets the polygon from viewer by id
    const entity = viewer.entities.getById(id);

    //if it exists, remove it
    if (entity) {
        viewer.entities.remove(entity);
    }

    handleHeightCommit(id, height)
});

//handles the delete button
document.addEventListener("delete-building", (event) => {
    const id = event.detail.id;

    //gets the polygon from viewer by id
    const entity = viewer.entities.getById(id);

    //if it exists, remove it
    if (entity) {
        viewer.entities.remove(entity);
    }

    //removes it from the database
    deletePolygon(id).then(() => {console.log("Polygon successfully deleted!");}).catch(error => {console.error(error);});
});