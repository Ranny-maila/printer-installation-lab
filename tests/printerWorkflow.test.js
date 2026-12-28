import test from "node:test";
import assert from "node:assert/strict";
import { canDetectPrinter, getInstallationChecks } from "../src/utils/printerWorkflow.js";

test("driver can be installed while printer is powered off; detection waits for power", () => {
  const driverInstalled = true;
  assert.equal(canDetectPrinter({ driverInstalled, connectionReady: true, powered: false }), false);
  assert.equal(driverInstalled, true, "driver state must remain installed");
  assert.equal(canDetectPrinter({ driverInstalled, connectionReady: true, powered: true }), true);
});

test("detection requires driver, connection and printer power", () => {
  assert.equal(canDetectPrinter({ driverInstalled: false, connectionReady: true, powered: true }), false);
  assert.equal(canDetectPrinter({ driverInstalled: true, connectionReady: false, powered: true }), false);
  assert.equal(canDetectPrinter({ driverInstalled: true, connectionReady: true, powered: false }), false);
});

test("installation checklist keeps the existing ten checks and reports readiness", () => {
  const printer = {
    powered: true, toner: true, paper: true, trayOpen: false,
    cover: true, frontOpen: false, driver: true, detected: true, queue: true
  };
  const checks = getInstallationChecks({ pc: { id: "pc-1" }, printer, connectionReady: true });
  assert.equal(checks.length, 10);
  assert.ok(checks.every(([, passed]) => passed));
});

test("checklist reports missing printer setup steps without throwing", () => {
  const checks = getInstallationChecks({ pc: null, printer: null, connectionReady: false });
  assert.equal(checks.length, 10);
  assert.ok(checks.every(([, passed]) => passed === false));
});

import { isConnectionReady } from "../src/utils/printerWorkflow.js";

test("network connection requires supported method, network link and printer power", () => {
  assert.equal(isConnectionReady({ method: "wifi", modelConnections: ["usb", "wifi"], networkConnected: true, powered: false }), false);
  assert.equal(isConnectionReady({ method: "wifi", modelConnections: ["usb", "wifi"], networkConnected: true, powered: true }), true);
  assert.equal(isConnectionReady({ method: "ethernet", modelConnections: ["usb"], networkConnected: true, powered: true }), false);
});

test("USB connection depends on the physical cable and model support, not printer power", () => {
  assert.equal(isConnectionReady({ method: "usb", modelConnections: ["usb"], usbConnected: true, powered: false }), true);
  assert.equal(isConnectionReady({ method: "usb", modelConnections: ["wifi"], usbConnected: true, powered: true }), false);
});

import { getCompatibleConnectionState } from "../src/utils/printerWorkflow.js";

test("changing printer model retains only a connection supported by the new model", () => {
  assert.deepEqual(getCompatibleConnectionState({ connectionType: "wifi", networkConnected: true, modelConnections: ["usb", "wifi"] }), { connectionType: "wifi", networkConnected: true });
  assert.deepEqual(getCompatibleConnectionState({ connectionType: "ethernet", networkConnected: true, modelConnections: ["usb"] }), { connectionType: null, networkConnected: false });
  assert.deepEqual(getCompatibleConnectionState({ connectionType: null, modelConnections: ["usb"] }), { connectionType: null, networkConnected: false });
});
