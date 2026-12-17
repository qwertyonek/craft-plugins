// Craft Composer — High-Performance Motion Design Extension for EffectCraft
// Inspired by Mister Horse Animation Composer.
// Author: qwertyonek
//
// Dockable ScriptUI panel providing 1-click kinetic typography, 2D layer
// transitions (In/Out), physical overshoot & bounce expressions, and
// essential motion workflow tools (9-point anchor snapper, stagger layers).

(function craftComposer(thisObj) {
  var ui = (thisObj instanceof Panel)
    ? thisObj
    : new Window("palette", "Craft Composer", undefined, { resizeable: true });

  ui.orientation = "column";
  ui.alignChildren = ["fill", "top"];
  ui.spacing = 8;
  ui.margins = 10;

  // ---------------------------------------------------------------- helpers

  function getComp() {
    var c = app.project.activeItem;
    if (!(c instanceof CompItem)) {
      statusText.text = "Open a composition first.";
      return null;
    }
    return c;
  }

  function getSelected(c) {
    var layers = c.selectedLayers;
    if (!layers || layers.length === 0) {
      statusText.text = "Select one or more layers.";
      return [];
    }
    return layers;
  }

  function getDurationSec(comp, frames) {
    var fps = comp.frameRate || 30;
    return frames / fps;
  }

  function makeEase(dims, speed, influence) {
    var arr = [];
    for (var d = 0; d < dims; d++) {
      arr.push(new KeyframeEase(speed, influence));
    }
    return arr;
  }

  // ---------------------------------------------------------------- header

  var headerGroup = ui.add("group");
  headerGroup.orientation = "row";
  headerGroup.alignChildren = ["left", "center"];

  var titleText = headerGroup.add("statictext", undefined, "CRAFT COMPOSER");
  titleText.helpTip = "Mister Horse-inspired Motion Engine by qwertyonek";

  var catGroup = ui.add("group");
  catGroup.orientation = "row";
  catGroup.alignChildren = ["fill", "center"];

  var modeSelect = catGroup.add("dropdownlist", undefined, [
    "Transitions (In & Out)",
    "Kinetic Typography",
    "Physics & Expressions",
    "Workflow & Stagger"
  ]);
  modeSelect.selection = 0;

  // ---------------------------------------------------------------- TAB 1: Transitions

  var tabTransitions = ui.add("group");
  tabTransitions.orientation = "column";
  tabTransitions.alignChildren = ["fill", "top"];
  tabTransitions.spacing = 6;

  // Transition settings
  var transSettings = tabTransitions.add("group");
  transSettings.orientation = "row";
  transSettings.alignChildren = ["left", "center"];
  transSettings.spacing = 6;

  transSettings.add("statictext", undefined, "Duration:");
  var transDurationInput = transSettings.add("edittext", undefined, "15");
  transDurationInput.characters = 4;
  transSettings.add("statictext", undefined, "fr");

  var transApplyAt = transSettings.add("dropdownlist", undefined, ["At In/Out Point", "At Playhead (CTI)"]);
  transApplyAt.selection = 0;

  // IN Transitions Panel
  var inPanel = tabTransitions.add("panel", undefined, "TRANSITION IN (Appear)");
  inPanel.orientation = "column";
  inPanel.alignChildren = ["fill", "top"];
  inPanel.spacing = 4;

  var inRow1 = inPanel.add("group");
  inRow1.orientation = "row";
  inRow1.spacing = 4;
  var btnPopOvershoot = inRow1.add("button", undefined, "Pop Overshoot");
  var btnSlideBottom = inRow1.add("button", undefined, "Slide Up");
  var btnSlideTop = inRow1.add("button", undefined, "Slide Down");

  var inRow2 = inPanel.add("group");
  inRow2.orientation = "row";
  inRow2.spacing = 4;
  var btnSlideLeft = inRow2.add("button", undefined, "Slide Right");
  var btnSlideRight = inRow2.add("button", undefined, "Slide Left");
  var btnDropBounce = inRow2.add("button", undefined, "Drop Bounce");

  var inRow3 = inPanel.add("group");
  inRow3.orientation = "row";
  inRow3.spacing = 4;
  var btnSpinIn = inRow3.add("button", undefined, "Spin & Pop");
  var btnFadeIn = inRow3.add("button", undefined, "Smooth Fade");

  // OUT Transitions Panel
  var outPanel = tabTransitions.add("panel", undefined, "TRANSITION OUT (Disappear)");
  outPanel.orientation = "column";
  outPanel.alignChildren = ["fill", "top"];
  outPanel.spacing = 4;

  var outRow1 = outPanel.add("group");
  outRow1.orientation = "row";
  outRow1.spacing = 4;
  var btnPopDown = outRow1.add("button", undefined, "Pop Shrink");
  var btnSlideOutBottom = outRow1.add("button", undefined, "Slide Down");
  var btnSlideOutTop = outRow1.add("button", undefined, "Slide Up");

  var outRow2 = outPanel.add("group");
  outRow2.orientation = "row";
  outRow2.spacing = 4;
  var btnSlideOutLeft = outRow2.add("button", undefined, "Slide Left");
  var btnSlideOutRight = outRow2.add("button", undefined, "Slide Right");
  var btnFadeOut = outRow2.add("button", undefined, "Smooth Fade");

  // ---------------------------------------------------------------- TAB 2: Text Typography

  var tabText = ui.add("group");
  tabText.orientation = "column";
  tabText.alignChildren = ["fill", "top"];
  tabText.spacing = 6;
  tabText.visible = false;

  var textPresetsPanel = tabText.add("panel", undefined, "KINETIC TYPOGRAPHY PRESETS");
  textPresetsPanel.orientation = "column";
  textPresetsPanel.alignChildren = ["fill", "top"];
  textPresetsPanel.spacing = 6;

  var btnTypeText = textPresetsPanel.add("button", undefined, "Typewriter (Character by Character)");
  btnTypeText.helpTip = "Reveals text glyph-by-glyph with precise hard character steps";

  var btnFadeUpText = textPresetsPanel.add("button", undefined, "Fade Up Characters (Smooth Rise)");
  btnFadeUpText.helpTip = "Letters rise smoothly with opacity fade";

  var btnBounceWordsText = textPresetsPanel.add("button", undefined, "Bounce In Words (Elastic Pop)");
  btnBounceWordsText.helpTip = "Words pop up with physical spring overshoot";

  var btnScrambleText = textPresetsPanel.add("button", undefined, "Hacker Scramble (Matrix Decode)");
  btnScrambleText.helpTip = "Random character noise resolves into final text";

  var btnTrackingText = textPresetsPanel.add("button", undefined, "Tracking In (Tighten Letter Spacing)");
  btnTrackingText.helpTip = "Wide letter tracking tightens into clean lockup";

  // ---------------------------------------------------------------- TAB 3: Physics & Expressions

  var tabPhysics = ui.add("group");
  tabPhysics.orientation = "column";
  tabPhysics.alignChildren = ["fill", "top"];
  tabPhysics.spacing = 6;
  tabPhysics.visible = false;

  var physicsPanel = tabPhysics.add("panel", undefined, "PHYSICS EXPRESSIONS (Mister Horse Secret)");
  physicsPanel.orientation = "column";
  physicsPanel.alignChildren = ["fill", "top"];
  physicsPanel.spacing = 6;

  var bounceRow = physicsPanel.add("group");
  bounceRow.orientation = "column";
  bounceRow.alignChildren = ["fill", "top"];
  bounceRow.spacing = 4;

  var btnInertialBounce = bounceRow.add("button", undefined, "Apply Inertial Bounce (Elastic Spring)");
  btnInertialBounce.helpTip = "Appends natural physics oscillation after any two keyframes";

  var btnOrganicWiggle = physicsPanel.add("button", undefined, "Apply Organic Wiggle (Position/Camera)");
  var btnPulseBreathe = physicsPanel.add("button", undefined, "Apply Pulse / Breathing (Scale Sine)");
  var btnClearExpressions = physicsPanel.add("button", undefined, "Strip / Remove Expressions");

  // ---------------------------------------------------------------- TAB 4: Workflow Tools

  var tabTools = ui.add("group");
  tabTools.orientation = "column";
  tabTools.alignChildren = ["fill", "top"];
  tabTools.spacing = 6;
  tabTools.visible = false;

  // Anchor Point 9-point Mover
  var anchorPanel = tabTools.add("panel", undefined, "ANCHOR POINT SNAPPER (9-Point Grid)");
  anchorPanel.orientation = "column";
  anchorPanel.alignChildren = ["center", "top"];
  anchorPanel.spacing = 3;

  var aRow1 = anchorPanel.add("group");
  aRow1.spacing = 3;
  var btnTL = aRow1.add("button", undefined, "TL"); btnTL.preferredSize = [42, 26];
  var btnTC = aRow1.add("button", undefined, "TC"); btnTC.preferredSize = [42, 26];
  var btnTR = aRow1.add("button", undefined, "TR"); btnTR.preferredSize = [42, 26];

  var aRow2 = anchorPanel.add("group");
  aRow2.spacing = 3;
  var btnML = aRow2.add("button", undefined, "ML"); btnML.preferredSize = [42, 26];
  var btnCC = aRow2.add("button", undefined, "CC"); btnCC.preferredSize = [42, 26];
  var btnMR = aRow2.add("button", undefined, "MR"); btnMR.preferredSize = [42, 26];

  var aRow3 = anchorPanel.add("group");
  aRow3.spacing = 3;
  var btnBL = aRow3.add("button", undefined, "BL"); btnBL.preferredSize = [42, 26];
  var btnBC = aRow3.add("button", undefined, "BC"); btnBC.preferredSize = [42, 26];
  var btnBR = aRow3.add("button", undefined, "BR"); btnBR.preferredSize = [42, 26];

  // Stagger Layers
  var staggerPanel = tabTools.add("panel", undefined, "TRANSITION SHIFTER (Stagger Layers)");
  staggerPanel.orientation = "column";
  staggerPanel.alignChildren = ["fill", "top"];
  staggerPanel.spacing = 4;

  var stagSettings = staggerPanel.add("group");
  stagSettings.orientation = "row";
  stagSettings.alignChildren = ["left", "center"];
  stagSettings.add("statictext", undefined, "Step:");
  var staggerStepInput = stagSettings.add("edittext", undefined, "2");
  staggerStepInput.characters = 3;
  stagSettings.add("statictext", undefined, "frames");

  var stagBtns = staggerPanel.add("group");
  stagBtns.orientation = "row";
  stagBtns.spacing = 4;
  var btnStaggerDown = stagBtns.add("button", undefined, "Stagger ↘ (1, 2, 3)");
  var btnStaggerUp = stagBtns.add("button", undefined, "Stagger ↗ (3, 2, 1)");

  var btnResetTransform = tabTools.add("button", undefined, "Reset Transform to Default");

  // ---------------------------------------------------------------- footer

  var statusText = ui.add("statictext", undefined, "Ready. Select layers to apply.");
  statusText.alignment = ["fill", "bottom"];

  // ---------------------------------------------------------------- tab switcher

  modeSelect.onChange = function () {
    var idx = modeSelect.selection ? modeSelect.selection.index : 0;
    tabTransitions.visible = (idx === 0);
    tabText.visible = (idx === 1);
    tabPhysics.visible = (idx === 2);
    tabTools.visible = (idx === 3);
    ui.layout.layout(true);
  };

  // ---------------------------------------------------------------- LOGIC: Transitions

  function getFrames() {
    var f = parseInt(transDurationInput.text, 10);
    return (isNaN(f) || f <= 0) ? 15 : f;
  }

  function applyPopOvershoot(isIn) {
    var c = getComp(); if (!c) return;
    var layers = getSelected(c); if (!layers.length) return;
    var dur = getDurationSec(c, getFrames());
    var atCTI = (transApplyAt.selection && transApplyAt.selection.index === 1);

    app.beginUndoGroup(isIn ? "Pop Overshoot In" : "Pop Overshoot Out");
    for (var i = 0; i < layers.length; i++) {
      var l = layers[i];
      var s = l.transform.scale;
      var curVal = s.value;
      var dims = curVal.length || 2;
      var t0 = atCTI ? c.time : (isIn ? l.inPoint : l.outPoint - dur);
      var t1 = t0 + dur;

      if (isIn) {
        var tMid = t0 + dur * 0.65;
        var overVal = [curVal[0] * 1.15, curVal[1] * 1.15];
        if (dims > 2) overVal.push(curVal[2] * 1.15);
        var zeroVal = [0, 0];
        if (dims > 2) zeroVal.push(0);

        s.setValueAtTime(t0, zeroVal);
        s.setValueAtTime(tMid, overVal);
        s.setValueAtTime(t1, curVal);

        var k1 = s.nearestKeyIndex(t0);
        var k2 = s.nearestKeyIndex(tMid);
        var k3 = s.nearestKeyIndex(t1);

        s.setTemporalEaseAtKey(k1, makeEase(dims, 0, 80), makeEase(dims, 0, 80));
        s.setTemporalEaseAtKey(k2, makeEase(dims, 0, 40), makeEase(dims, 0, 40));
        s.setTemporalEaseAtKey(k3, makeEase(dims, 0, 75), makeEase(dims, 0, 75));
      } else {
        var zeroVal = [0, 0];
        if (dims > 2) zeroVal.push(0);
        s.setValueAtTime(t0, curVal);
        s.setValueAtTime(t1, zeroVal);

        var k1 = s.nearestKeyIndex(t0);
        var k2 = s.nearestKeyIndex(t1);
        s.setTemporalEaseAtKey(k1, makeEase(dims, 0, 40), makeEase(dims, 0, 40));
        s.setTemporalEaseAtKey(k2, makeEase(dims, 0, 85), makeEase(dims, 0, 85));
      }
    }
    app.endUndoGroup();
    statusText.text = "Applied Pop " + (isIn ? "In" : "Out") + " to " + layers.length + " layer(s).";
  }

  btnPopOvershoot.onClick = function () { applyPopOvershoot(true); };
  btnPopDown.onClick = function () { applyPopOvershoot(false); };

  function applySlide(dx, dy, isIn) {
    var c = getComp(); if (!c) return;
    var layers = getSelected(c); if (!layers.length) return;
    var dur = getDurationSec(c, getFrames());
    var atCTI = (transApplyAt.selection && transApplyAt.selection.index === 1);

    app.beginUndoGroup("Slide " + (isIn ? "In" : "Out"));
    for (var i = 0; i < layers.length; i++) {
      var l = layers[i];
      var p = l.transform.position;
      var curPos = p.value;
      var dims = curPos.length || 2;
      var t0 = atCTI ? c.time : (isIn ? l.inPoint : l.outPoint - dur);
      var t1 = t0 + dur;

      var offsetPos = [curPos[0] + dx, curPos[1] + dy];
      if (dims > 2) offsetPos.push(curPos[2]);

      if (isIn) {
        p.setValueAtTime(t0, offsetPos);
        p.setValueAtTime(t1, curPos);

        var k1 = p.nearestKeyIndex(t0);
        var k2 = p.nearestKeyIndex(t1);
        p.setTemporalEaseAtKey(k1, makeEase(dims, 0, 85), makeEase(dims, 0, 85));
        p.setTemporalEaseAtKey(k2, makeEase(dims, 0, 85), makeEase(dims, 0, 85));
      } else {
        p.setValueAtTime(t0, curPos);
        p.setValueAtTime(t1, offsetPos);

        var k1 = p.nearestKeyIndex(t0);
        var k2 = p.nearestKeyIndex(t1);
        p.setTemporalEaseAtKey(k1, makeEase(dims, 0, 50), makeEase(dims, 0, 50));
        p.setTemporalEaseAtKey(k2, makeEase(dims, 0, 90), makeEase(dims, 0, 90));
      }
    }
    app.endUndoGroup();
    statusText.text = "Applied Slide to " + layers.length + " layer(s).";
  }

  btnSlideBottom.onClick = function () { var c = getComp(); applySlide(0, c ? c.height * 0.4 : 400, true); };
  btnSlideTop.onClick = function () { var c = getComp(); applySlide(0, -(c ? c.height * 0.4 : 400), true); };
  btnSlideLeft.onClick = function () { var c = getComp(); applySlide(c ? c.width * 0.4 : 600, 0, true); };
  btnSlideRight.onClick = function () { var c = getComp(); applySlide(-(c ? c.width * 0.4 : 600), 0, true); };

  btnSlideOutBottom.onClick = function () { var c = getComp(); applySlide(0, c ? c.height * 0.4 : 400, false); };
  btnSlideOutTop.onClick = function () { var c = getComp(); applySlide(0, -(c ? c.height * 0.4 : 400), false); };
  btnSlideOutLeft.onClick = function () { var c = getComp(); applySlide(-(c ? c.width * 0.4 : 600), 0, false); };
  btnSlideOutRight.onClick = function () { var c = getComp(); applySlide(c ? c.width * 0.4 : 600, 0, false); };

  btnDropBounce.onClick = function () {
    var c = getComp(); if (!c) return;
    var layers = getSelected(c); if (!layers.length) return;
    var dur = getDurationSec(c, getFrames());
    var atCTI = (transApplyAt.selection && transApplyAt.selection.index === 1);

    app.beginUndoGroup("Drop Bounce In");
    for (var i = 0; i < layers.length; i++) {
      var l = layers[i];
      var p = l.transform.position;
      var curPos = p.value;
      var dims = curPos.length || 2;
      var t0 = atCTI ? c.time : l.inPoint;
      var t1 = t0 + dur;
      var tBounce = t0 + dur * 0.7;

      var dropPos = [curPos[0], curPos[1] - 450];
      var bPos = [curPos[0], curPos[1] - 40];
      if (dims > 2) { dropPos.push(curPos[2]); bPos.push(curPos[2]); }

      p.setValueAtTime(t0, dropPos);
      p.setValueAtTime(tBounce, curPos);
      p.setValueAtTime(t0 + dur * 0.85, bPos);
      p.setValueAtTime(t1, curPos);
    }
    app.endUndoGroup();
    statusText.text = "Applied Drop Bounce to " + layers.length + " layer(s).";
  };

  btnSpinIn.onClick = function () {
    var c = getComp(); if (!c) return;
    var layers = getSelected(c); if (!layers.length) return;
    var dur = getDurationSec(c, getFrames());
    var atCTI = (transApplyAt.selection && transApplyAt.selection.index === 1);

    app.beginUndoGroup("Spin In");
    for (var i = 0; i < layers.length; i++) {
      var l = layers[i];
      var r = l.transform.rotation;
      var s = l.transform.scale;
      var curRot = r.value;
      var curScale = s.value;
      var dims = curScale.length || 2;
      var t0 = atCTI ? c.time : l.inPoint;
      var t1 = t0 + dur;

      r.setValueAtTime(t0, curRot - 180);
      r.setValueAtTime(t1, curRot);
      var zeroScale = [0, 0]; if (dims > 2) zeroScale.push(0);
      s.setValueAtTime(t0, zeroScale);
      s.setValueAtTime(t1, curScale);

      var kr1 = r.nearestKeyIndex(t0);
      var kr2 = r.nearestKeyIndex(t1);
      r.setTemporalEaseAtKey(kr1, [new KeyframeEase(0, 80)], [new KeyframeEase(0, 80)]);
      r.setTemporalEaseAtKey(kr2, [new KeyframeEase(0, 80)], [new KeyframeEase(0, 80)]);
    }
    app.endUndoGroup();
    statusText.text = "Applied Spin & Pop to " + layers.length + " layer(s).";
  };

  function applyFade(isIn) {
    var c = getComp(); if (!c) return;
    var layers = getSelected(c); if (!layers.length) return;
    var dur = getDurationSec(c, getFrames());
    var atCTI = (transApplyAt.selection && transApplyAt.selection.index === 1);

    app.beginUndoGroup("Smooth Fade " + (isIn ? "In" : "Out"));
    for (var i = 0; i < layers.length; i++) {
      var l = layers[i];
      var o = l.transform.opacity;
      var t0 = atCTI ? c.time : (isIn ? l.inPoint : l.outPoint - dur);
      var t1 = t0 + dur;

      o.setValueAtTime(t0, isIn ? 0 : 100);
      o.setValueAtTime(t1, isIn ? 100 : 0);

      var k1 = o.nearestKeyIndex(t0);
      var k2 = o.nearestKeyIndex(t1);
      o.setTemporalEaseAtKey(k1, [new KeyframeEase(0, 75)], [new KeyframeEase(0, 75)]);
      o.setTemporalEaseAtKey(k2, [new KeyframeEase(0, 75)], [new KeyframeEase(0, 75)]);
    }
    app.endUndoGroup();
    statusText.text = "Applied Smooth Fade to " + layers.length + " layer(s).";
  }

  btnFadeIn.onClick = function () { applyFade(true); };
  btnFadeOut.onClick = function () { applyFade(false); };

  // ---------------------------------------------------------------- LOGIC: Text Typography

  function applyTextPreset(presetId, presetName) {
    var c = getComp(); if (!c) return;
    var layers = getSelected(c); if (!layers.length) return;

    app.beginUndoGroup("Apply " + presetName);
    var appliedCount = 0;
    for (var i = 0; i < layers.length; i++) {
      var l = layers[i];
      try {
        app.run("layer.applyTextPreset", { layer: l.id, preset: presetId });
        appliedCount++;
      } catch (err) {
        // Non-text layer or error
      }
    }
    app.endUndoGroup();

    if (appliedCount > 0) {
      statusText.text = "Applied " + presetName + " to " + appliedCount + " text layer(s).";
    } else {
      statusText.text = "Select a Text Layer to apply typography presets.";
    }
  }

  btnTypeText.onClick = function () { applyTextPreset("typewriter", "Typewriter"); };
  btnFadeUpText.onClick = function () { applyTextPreset("fadeUpCharacters", "Fade Up Characters"); };
  btnBounceWordsText.onClick = function () { applyTextPreset("bounceInWords", "Bounce In Words"); };
  btnScrambleText.onClick = function () { applyTextPreset("scramble", "Hacker Scramble"); };
  btnTrackingText.onClick = function () { applyTextPreset("trackingIn", "Tracking In"); };

  // ---------------------------------------------------------------- LOGIC: Expressions

  var INERTIAL_BOUNCE_EXPR = [
    "// Craft Inertial Bounce (Mister Horse Physics)",
    "var amp = 0.05, freq = 3.5, decay = 5.0;",
    "var n = 0;",
    "if (numKeys > 0) {",
    "  n = nearestKey(time).index;",
    "  if (key(n).time > time) n--;",
    "}",
    "if (n > 0) {",
    "  var t = time - key(n).time;",
    "  var v = velocityAtTime(key(n).time - 0.001);",
    "  value + v * amp * Math.sin(freq * t * 2 * Math.PI) / Math.exp(decay * t);",
    "} else {",
    "  value;",
    "}"
  ].join("\n");

  var ORGANIC_WIGGLE_EXPR = [
    "// Craft Organic Wiggle",
    "wiggle(2.0, 25);"
  ].join("\n");

  var PULSE_BREATHE_EXPR = [
    "// Craft Smooth Pulse / Breathing",
    "var freq = 1.5, amp = 6;",
    "var s = Math.sin(time * freq * Math.PI * 2) * amp;",
    "[value[0] + s, value[1] + s];"
  ].join("\n");

  btnInertialBounce.onClick = function () {
    var c = getComp(); if (!c) return;
    var layers = getSelected(c); if (!layers.length) return;

    app.beginUndoGroup("Apply Inertial Bounce");
    for (var i = 0; i < layers.length; i++) {
      var l = layers[i];
      // Apply to Position and Scale
      try { l.transform.position.expression = INERTIAL_BOUNCE_EXPR; } catch (e) {}
      try { l.transform.scale.expression = INERTIAL_BOUNCE_EXPR; } catch (e) {}
    }
    app.endUndoGroup();
    statusText.text = "Inertial Bounce applied to " + layers.length + " layer(s).";
  };

  btnOrganicWiggle.onClick = function () {
    var c = getComp(); if (!c) return;
    var layers = getSelected(c); if (!layers.length) return;

    app.beginUndoGroup("Apply Organic Wiggle");
    for (var i = 0; i < layers.length; i++) {
      var l = layers[i];
      try { l.transform.position.expression = ORGANIC_WIGGLE_EXPR; } catch (e) {}
    }
    app.endUndoGroup();
    statusText.text = "Organic Wiggle applied to " + layers.length + " layer(s).";
  };

  btnPulseBreathe.onClick = function () {
    var c = getComp(); if (!c) return;
    var layers = getSelected(c); if (!layers.length) return;

    app.beginUndoGroup("Apply Pulse");
    for (var i = 0; i < layers.length; i++) {
      var l = layers[i];
      try { l.transform.scale.expression = PULSE_BREATHE_EXPR; } catch (e) {}
    }
    app.endUndoGroup();
    statusText.text = "Pulse / Breathing applied to " + layers.length + " layer(s).";
  };

  btnClearExpressions.onClick = function () {
    var c = getComp(); if (!c) return;
    var layers = getSelected(c); if (!layers.length) return;

    app.beginUndoGroup("Clear Expressions");
    for (var i = 0; i < layers.length; i++) {
      var l = layers[i];
      try { l.transform.position.expression = ""; } catch (e) {}
      try { l.transform.scale.expression = ""; } catch (e) {}
      try { l.transform.rotation.expression = ""; } catch (e) {}
      try { l.transform.opacity.expression = ""; } catch (e) {}
    }
    app.endUndoGroup();
    statusText.text = "Expressions stripped from " + layers.length + " layer(s).";
  };

  // ---------------------------------------------------------------- LOGIC: Anchor Point 9-Point Grid

  function snapAnchorPoint(alignX, alignY) {
    var c = getComp(); if (!c) return;
    var layers = getSelected(c); if (!layers.length) return;

    app.beginUndoGroup("Snap Anchor Point");
    var snapped = 0;
    for (var i = 0; i < layers.length; i++) {
      var l = layers[i];
      try {
        var r = l.sourceRectAtTime(c.time, false);
        if (!r || r.width === undefined) continue;

        var oldA = l.transform.anchorPoint.value;
        var curP = l.transform.position.value;

        var targetAX = r.left + r.width * alignX;
        var targetAY = r.top + r.height * alignY;

        var dx = targetAX - oldA[0];
        var dy = targetAY - oldA[1];

        // Shift anchor point and compensate position so layer doesn't jump
        l.transform.anchorPoint.setValue([targetAX, targetAY]);
        l.transform.position.setValue([curP[0] + dx, curP[1] + dy]);
        snapped++;
      } catch (err) {}
    }
    app.endUndoGroup();
    statusText.text = "Snapped Anchor Point on " + snapped + " layer(s).";
  }

  btnTL.onClick = function () { snapAnchorPoint(0.0, 0.0); };
  btnTC.onClick = function () { snapAnchorPoint(0.5, 0.0); };
  btnTR.onClick = function () { snapAnchorPoint(1.0, 0.0); };

  btnML.onClick = function () { snapAnchorPoint(0.0, 0.5); };
  btnCC.onClick = function () { snapAnchorPoint(0.5, 0.5); };
  btnMR.onClick = function () { snapAnchorPoint(1.0, 0.5); };

  btnBL.onClick = function () { snapAnchorPoint(0.0, 1.0); };
  btnBC.onClick = function () { snapAnchorPoint(0.5, 1.0); };
  btnBR.onClick = function () { snapAnchorPoint(1.0, 1.0); };

  // ---------------------------------------------------------------- LOGIC: Stagger Layers

  function staggerLayers(reverse) {
    var c = getComp(); if (!c) return;
    var layers = getSelected(c); if (!layers.length) return;

    var stepFrames = parseInt(staggerStepInput.text, 10);
    if (isNaN(stepFrames) || stepFrames <= 0) stepFrames = 2;
    var stepSec = stepFrames / (c.frameRate || 30);

    app.beginUndoGroup("Stagger Layers");
    var baseTime = layers[0].startTime;

    for (var i = 0; i < layers.length; i++) {
      var idx = reverse ? (layers.length - 1 - i) : i;
      var offset = idx * stepSec;
      layers[i].startTime = baseTime + offset;
    }
    app.endUndoGroup();
    statusText.text = "Staggered " + layers.length + " layer(s) by " + stepFrames + " fr.";
  }

  btnStaggerDown.onClick = function () { staggerLayers(false); };
  btnStaggerUp.onClick = function () { staggerLayers(true); };

  btnResetTransform.onClick = function () {
    var c = getComp(); if (!c) return;
    var layers = getSelected(c); if (!layers.length) return;

    app.beginUndoGroup("Reset Transform");
    for (var i = 0; i < layers.length; i++) {
      var l = layers[i];
      try {
        l.transform.scale.setValue([100, 100]);
        l.transform.rotation.setValue(0);
        l.transform.opacity.setValue(100);
      } catch (e) {}
    }
    app.endUndoGroup();
    statusText.text = "Reset transform on " + layers.length + " layer(s).";
  };

  // ---------------------------------------------------------------- layout & show

  if (ui instanceof Window) {
    ui.center();
    ui.show();
  } else {
    ui.layout.layout(true);
  }
})(this);
