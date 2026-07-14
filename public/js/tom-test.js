document.addEventListener("DOMContentLoaded", () => {
  const validObjectParse = window.initialTableData;
  const keys = Object.keys(validObjectParse[0]);
  let tableHeaders = [];

  keys.forEach((key) => {
    let header = {
      title: key,
      field: key,
      editable: true,
      editor: "input",
      editorParams:{
        search:true,
        selectContents:true,
        elementAttributes:{ maxlength:"500" },
      },
    };
    if (key === "id") {
      header.editable = false;
      header.width = 50;
    }
    if (key === "is_deleted") {
      header.width = 60;
      header.tooltip = "delete";
      header.cellClick = function(e, cell) {
        let deleteRow = cell.getRow();
        deleteRow.update({ is_deleted: "true" });
        alert("DELETE?");
      };
    }
    tableHeaders.push(header);
  });

  const table = new Tabulator("#tables-test", {
    height: 500,
    data: validObjectParse,
    layout: "fitColumns",
    columns: tableHeaders,
  });

  // Example event listeners for hide/show column, add row, save edits
  const hideId = document.getElementById("id");
  hideId.addEventListener("change", () => {
    const column = table.getColumn("id");
    hideId.checked ? column.hide() : column.show();
  });

  const addRowButton = document.getElementById("add-row");
  addRowButton.addEventListener("click", () => {
    const newEmptyRowObject = keys.reduce((acc, key) => ({ ...acc, [key]: '' }), {});
    table.addRow(newEmptyRowObject, false);
  });

  const saveButton = document.getElementById("save-table");
  saveButton.addEventListener("click", async () => {
    const currentTableState = table.getData();
    const justNewRows = currentTableState.filter(row => row.id == '');

    const changedCells = table.getEditedCells();
    const changedRows = changedCells.map(cell => cell.getRow().getData());

    const uniqueChangedRows = [];
    const seenIds = new Set();
    for (const row of changedRows) {
      if (row.id !== '' && !seenIds.has(row.id)) {
        seenIds.add(row.id);
        uniqueChangedRows.push(row);
      }
    }

    await fetch("/save-table", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        "unique-changed-rows": uniqueChangedRows,
        "just-new-rows": justNewRows,
      }),
    });

    window.location.reload();
  });
});
