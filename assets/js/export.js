/**
 * eFarm — Export Manager
 * export.js · Module 1
 *
 * Exportation de données en CSV, Excel (SheetJS) et PDF (jsPDF + AutoTable)
 * Usage: EFarmExport.csv(data, columns, filename)
 *        EFarmExport.excel(data, columns, filename, sheetName)
 *        EFarmExport.pdf(data, columns, filename, title)
 */

'use strict';

const EFarmExport = {

  /* ════════════════════════════════════════════
     CSV
  ════════════════════════════════════════════ */
  /**
   * @param {Array}  data      - Tableau d'objets
   * @param {Array}  columns   - [{key:'field', label:'Titre'}, ...]
   * @param {string} filename  - Nom du fichier (sans extension)
   */
  csv(data, columns, filename = 'export') {
    if (!data || !data.length) {
      EFarmApp.notify('Export CSV', 'Aucune donnée à exporter.', 'warning');
      return;
    }

    const headers = columns.map(c => `"${c.label}"`).join(',');
    const rows = data.map(row =>
      columns.map(c => {
        const val = this._getNestedValue(row, c.key);
        const str = val !== null && val !== undefined ? String(val) : '';
        return `"${str.replace(/"/g, '""')}"`;
      }).join(',')
    );

    const csvContent = '\uFEFF' + [headers, ...rows].join('\r\n'); // BOM for Excel UTF-8
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    this._download(blob, `${filename}_${this._timestamp()}.csv`);
    EFarmApp.notify('Export CSV', 'Fichier CSV téléchargé avec succès.', 'success');
  },

  /* ════════════════════════════════════════════
     EXCEL — via SheetJS (xlsx)
  ════════════════════════════════════════════ */
  /**
   * @param {Array}  data
   * @param {Array}  columns
   * @param {string} filename
   * @param {string} sheetName
   */
  excel(data, columns, filename = 'export', sheetName = 'Données') {
    if (typeof XLSX === 'undefined') {
      EFarmApp.notify('Export Excel', 'La librairie SheetJS n\'est pas chargée.', 'danger');
      return;
    }
    if (!data || !data.length) {
      EFarmApp.notify('Export Excel', 'Aucune donnée à exporter.', 'warning');
      return;
    }

    // Construire les données pour SheetJS
    const headerRow = columns.map(c => c.label);
    const dataRows  = data.map(row =>
      columns.map(c => {
        const val = this._getNestedValue(row, c.key);
        return val !== null && val !== undefined ? val : '';
      })
    );

    const wsData = [headerRow, ...dataRows];
    const ws     = XLSX.utils.aoa_to_sheet(wsData);

    // Style en-têtes (gras)
    const headerRange = XLSX.utils.decode_range(ws['!ref']);
    for (let C = headerRange.s.c; C <= headerRange.e.c; C++) {
      const cellAddr = XLSX.utils.encode_cell({ r: 0, c: C });
      if (!ws[cellAddr]) continue;
      ws[cellAddr].s = {
        font: { bold: true, color: { rgb: 'FFFFFF' } },
        fill: { fgColor: { rgb: '2D6A4F' } },
        alignment: { horizontal: 'center' },
      };
    }

    // Auto-width colonnes
    const colWidths = columns.map((c, i) => {
      const maxLen = Math.max(
        c.label.length,
        ...dataRows.map(r => String(r[i] || '').length)
      );
      return { wch: Math.min(maxLen + 2, 50) };
    });
    ws['!cols'] = colWidths;

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, sheetName.substring(0, 31));

    // Métadonnées
    wb.Props = {
      Title:   `eFarm — ${sheetName}`,
      Author:  'eFarm System',
      Company: 'eFarm',
      CreatedDate: new Date(),
    };

    XLSX.writeFile(wb, `${filename}_${this._timestamp()}.xlsx`);
    EFarmApp.notify('Export Excel', 'Fichier Excel téléchargé avec succès.', 'success');
  },

  /* ════════════════════════════════════════════
     PDF — via jsPDF + AutoTable
  ════════════════════════════════════════════ */
  /**
   * @param {Array}  data
   * @param {Array}  columns
   * @param {string} filename
   * @param {string} title       - Titre du rapport
   * @param {string} subtitle    - Sous-titre (optionnel)
   * @param {string} orientation - 'landscape' | 'portrait'
   */
  pdf(data, columns, filename = 'export', title = 'Rapport eFarm', subtitle = '', orientation = 'landscape') {
    if (typeof jspdf === 'undefined' && typeof window.jspdf === 'undefined') {
      EFarmApp.notify('Export PDF', 'La librairie jsPDF n\'est pas chargée.', 'danger');
      return;
    }
    if (!data || !data.length) {
      EFarmApp.notify('Export PDF', 'Aucune donnée à exporter.', 'warning');
      return;
    }

    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ orientation, unit: 'mm', format: 'a4' });

    const pageWidth = doc.internal.pageSize.getWidth();
    const green     = [45, 106, 79];
    const greenPale = [232, 245, 233];
    const gray      = [100, 100, 100];

    /* ── En-tête ── */
    // Bande verte en haut
    doc.setFillColor(...green);
    doc.rect(0, 0, pageWidth, 18, 'F');

    // Logo texte
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(14);
    doc.setTextColor(255, 255, 255);
    doc.text('eFarm', 12, 12);

    // Titre rapport
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text(title, pageWidth / 2, 12, { align: 'center' });

    // Date
    doc.setFontSize(8);
    doc.text(new Date().toLocaleDateString('fr-FR', { year: 'numeric', month: 'long', day: 'numeric' }), pageWidth - 12, 12, { align: 'right' });

    /* ── Sous-titre ── */
    let startY = 26;
    if (subtitle) {
      doc.setTextColor(...gray);
      doc.setFontSize(9);
      doc.text(subtitle, 12, startY);
      startY += 8;
    }

    /* ── Tableau ── */
    const headers = columns.map(c => c.label);
    const rows    = data.map(row =>
      columns.map(c => {
        const val = this._getNestedValue(row, c.key);
        return val !== null && val !== undefined ? String(val) : '—';
      })
    );

    doc.autoTable({
      head:    [headers],
      body:    rows,
      startY,
      margin:  { left: 10, right: 10 },
      styles: {
        fontSize:    8,
        cellPadding: 3,
        valign:      'middle',
        overflow:    'linebreak',
      },
      headStyles: {
        fillColor:   green,
        textColor:   [255, 255, 255],
        fontStyle:   'bold',
        fontSize:    8,
      },
      alternateRowStyles: { fillColor: greenPale },
      columnStyles: { 0: { cellWidth: 'auto' } },

      /* ── Pied de page ── */
      didDrawPage(d) {
        const pgCount = doc.internal.getNumberOfPages();
        const pgNum   = d.pageNumber;
        doc.setFontSize(7);
        doc.setTextColor(...gray);
        doc.text(
          `eFarm — ${title} · Page ${pgNum} / ${pgCount}`,
          pageWidth / 2,
          doc.internal.pageSize.getHeight() - 5,
          { align: 'center' }
        );
      },
    });

    /* ── Résumé ── */
    const finalY = doc.lastAutoTable.finalY + 6;
    if (finalY < doc.internal.pageSize.getHeight() - 15) {
      doc.setFontSize(7);
      doc.setTextColor(...gray);
      doc.text(`Total enregistrements : ${data.length}`, 12, finalY);
      doc.text(`Généré par eFarm le ${new Date().toLocaleString('fr-FR')}`, pageWidth - 12, finalY, { align: 'right' });
    }

    doc.save(`${filename}_${this._timestamp()}.pdf`);
    EFarmApp.notify('Export PDF', 'Fichier PDF téléchargé avec succès.', 'success');
  },

  /* ════════════════════════════════════════════
     UTILITAIRES PRIVÉS
  ════════════════════════════════════════════ */

  /* Lire une valeur imbriquée: 'cow.tag' → row.cow.tag */
  _getNestedValue(obj, key) {
    return key.split('.').reduce((o, k) => (o && o[k] !== undefined ? o[k] : null), obj);
  },

  /* Timestamp pour nommer les fichiers */
  _timestamp() {
    const d = new Date();
    return [
      d.getFullYear(),
      String(d.getMonth() + 1).padStart(2, '0'),
      String(d.getDate()).padStart(2, '0'),
      String(d.getHours()).padStart(2, '0'),
      String(d.getMinutes()).padStart(2, '0'),
    ].join('');
  },

  /* Déclencher le téléchargement d'un Blob */
  _download(blob, filename) {
    const url  = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href     = url;
    link.download = filename;
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  },

  /* ════════════════════════════════════════════
     HELPERS — Générer la barre d'outils d'export
  ════════════════════════════════════════════ */
  /**
   * Retourne le HTML de la toolbar d'export
   * @param {string} tableId  - ID de la table DataTable (pour export depuis DOM)
   * @param {string} prefix   - Préfixe des boutons d'action (data-export-*)
   */
  renderToolbar(tableId, prefix) {
    return `
      <div class="export-toolbar" data-table="${tableId}" data-prefix="${prefix}">
        <span class="text-muted me-1" style="font-size:.78rem;">Exporter :</span>
        <button class="btn btn-export-csv" data-action="export-csv">
          <i class="bi bi-filetype-csv"></i> CSV
        </button>
        <button class="btn btn-export-excel" data-action="export-excel">
          <i class="bi bi-file-earmark-excel"></i> Excel
        </button>
        <button class="btn btn-export-pdf" data-action="export-pdf">
          <i class="bi bi-file-earmark-pdf"></i> PDF
        </button>
      </div>`;
  },

  /**
   * Attacher les événements d'export à une toolbar
   * @param {string}   selector   - Sélecteur jQuery de la toolbar
   * @param {Function} getDataFn  - Fonction qui retourne {data, columns, title}
   * @param {string}   filename   - Nom de base du fichier
   */
  bindToolbar(selector, getDataFn, filename) {
    $(document).on('click', `${selector} [data-action]`, function () {
      const action = $(this).data('action');
      const { data, columns, title } = getDataFn();

      if (!data || !data.length) {
        EFarmApp.notify('Export', 'Aucune donnée à exporter.', 'warning');
        return;
      }

      switch (action) {
        case 'export-csv':   EFarmExport.csv(data, columns, filename); break;
        case 'export-excel': EFarmExport.excel(data, columns, filename, title); break;
        case 'export-pdf':   EFarmExport.pdf(data, columns, filename, title); break;
      }
    });
  },
};
