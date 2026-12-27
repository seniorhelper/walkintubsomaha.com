/* Which bathing setup to look at first. Pure rules, no page access, so it can be tested in Node. */
(function (root) {
  "use strict";
  var STYLES = {
    inward: { name: "A walk-in tub with an inward-opening door", why: "The door swings into the tub, so it needs no extra floor space in the room." },
    outward: { name: "A walk-in tub with an outward-opening door", why: "The door swings away from you, which leaves more room to step in and sit down." },
    transfer: { name: "A wheelchair-transfer tub", why: "It is made for sliding from a chair to the seat, with a wide outward door or a side that opens." },
    combo: { name: "A walk-in tub and shower combination", why: "One fixture serves the seated bather and the person who still showers standing up." },
    shower: { name: "A low-threshold or roll-in shower instead of a tub", why: "There is little or no ledge to step over, and no waiting in the seat while water fills and drains." }
  };
  function recommend(a) {
    var key, notes = [], measure = [];
    var m = a.mobility, space = a.space;
    if (m === "low" || m === "noxfer") {
      key = "shower";
      if (m === "noxfer") { notes.push("Ask an occupational therapist how the move in and out will work, and who will help, before you buy anything."); }
    } else if (m === "transfer") {
      key = space === "no" ? "shower" : "transfer";
      if (space === "no") { notes.push("A transfer tub usually needs open floor beside it. With tight space, price a roll-in shower too."); }
      if (space === "unsure") { notes.push("Check that a chair can pull up beside the tub before you settle on this."); }
    } else if (a.others === "yes") {
      key = "combo";
    } else if (m === "some") {
      key = space === "yes" ? "outward" : "inward";
    } else {
      key = "inward";
    }
    if (key !== "shower") {
      notes.push("In a walk-in tub you sit inside with the door shut while it fills and drains. Make sure the bather is comfortable with that.");
    }
    if (a.current === "shower" && key !== "shower") { notes.push("You have a shower now. A tub may need the drain and supply lines moved, so price a new shower as well."); }
    if (key !== "shower") {
      if (a.heater === "small") { notes.push("A smaller water heater may not give a full warm bath. Ask for the tub's fill volume in gallons before you choose."); }
      else if (a.heater === "unsure") { notes.push("Read the gallon size on your water heater label. Compare it with the tub's fill volume."); }
      else if (a.heater === "tankless") { notes.push("With a tankless heater, ask what flow rate the tub filler needs."); }
      measure.push("The tub space: length, width and which end the drain is on");
    } else {
      measure.push("The tub or shower space: length, width and where the drain sits");
    }
    measure.push("The narrowest doorway and every hall turn from the front door to the bathroom");
    measure.push("Clear floor in front of the fixture, including the toilet and vanity");
    if (a.door === "narrow") { notes.push("A narrow doorway can stop a one-piece unit. Ask how it gets in before you order."); }
    if (a.door === "unsure") { notes.push("Measure the bathroom doorway with the door open, from the door face to the stop."); }
    if (a.floor === "upper") { notes.push("Upstairs bathrooms: ask who checks that the floor can carry the tub, the water and the person."); measure.push("Stair width and landing turns"); }
    if (key !== "shower") { measure.push("Where the nearest electrical panel is, if you want jets or a heater"); }
    if (a.tenure === "rent") { notes.push("You rent. Get the landlord's written permission before anything is ordered or removed."); }
    return { key: key, name: STYLES[key].name, why: STYLES[key].why, notes: notes, measure: measure };
  }
  var api = { recommend: recommend, styles: STYLES };
  if (typeof module !== "undefined" && module.exports) { module.exports = api; } else { root.WTLogic = api; }
})(typeof window !== "undefined" ? window : this);
