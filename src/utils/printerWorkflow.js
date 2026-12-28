export function canDetectPrinter({ driverInstalled, connectionReady, powered }) {
  return Boolean(driverInstalled && connectionReady && powered);
}

export function getInstallationChecks({ pc, printer, connectionReady }) {
  return [
    ["Computer added", Boolean(pc)],
    ["Printer added", Boolean(printer)],
    ["Printer powered on", Boolean(printer?.powered)],
    ["Printer connection established", Boolean(connectionReady)],
    ["Toner installed", Boolean(printer?.toner)],
    ["Paper loaded and tray closed", Boolean(printer?.paper && !printer?.trayOpen)],
    ["Front access panel closed", Boolean(printer?.cover && !printer?.frontOpen)],
    ["Correct driver installed", Boolean(printer?.driver)],
    ["Windows detected printer", Boolean(printer?.detected)],
    ["Print queue ready", Boolean(printer?.queue)],
  ];
}
