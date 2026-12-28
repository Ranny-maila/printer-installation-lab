export const initialLabState = {
  powerCableConnected: false,
  usbCableConnected: false,
  printerPoweredOn: false,
  printerDetected: false,
  driverInstalled: false,
  defaultPrinter: false,
  testPagePrinted: false,
};

export const missionSteps = [
  { id: "power", title: "Connect printer power", detail: "Connect the AC power lead to the printer and a wall outlet." },
  { id: "usb", title: "Connect USB data cable", detail: "Connect USB-B at the printer and USB-A at the workstation." },
  { id: "on", title: "Power on the printer", detail: "Switch on the printer and wait for its Ready state." },
  { id: "detect", title: "Detect printer in Windows", detail: "Find the connected printer in Printers & scanners." },
  { id: "driver", title: "Install the correct driver", detail: "Choose a compatible driver for the simulated printer and OS." },
  { id: "default", title: "Set as default printer", detail: "Configure the printer as the workstation default." },
  { id: "test", title: "Print a test page", detail: "Submit a test page and confirm successful completion." },
];
