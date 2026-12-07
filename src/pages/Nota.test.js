import React from 'react';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { getDocsFromCache } from 'firebase/firestore';
import html2canvas from 'html2canvas';
import { useReactToPrint } from 'react-to-print';
import Nota from './Nota';

jest.mock('../firebase-config', () => ({ db: {} }));
jest.mock('../components/utenti', () => ({ supa: ['test-user'], guid: [], tutti: ['test-user'] }));
jest.mock('./OrdineCliData', () => ({ AutoProdCli: [] }));
jest.mock('firebase/firestore', () => ({
  collection: jest.fn(),
  doc: jest.fn(),
  getDoc: async () => ({ exists: () => true, data: () => ({ updatedAtMillis: 1 }) }),
  getDocs: async () => ({ docs: [] }),
  getDocsFromCache: jest.fn(),
  onSnapshot: () => () => {},
  orderBy: jest.fn(),
  query: jest.fn(),
  updateDoc: async () => {},
  where: jest.fn(),
}));
jest.mock('html2canvas', () => jest.fn());
jest.mock('jspdf', () => ({
  jsPDF: function () {
    return {
      getImageProperties: () => ({ height: 100, width: 100 }),
      internal: { pageSize: { getWidth: () => 210 } },
      addImage: jest.fn(),
      output: () => new Blob([], { type: 'application/pdf' }),
    };
  },
}));
jest.mock('react-to-print', () => ({ useReactToPrint: jest.fn() }));

beforeEach(() => {
  localStorage.clear();
  localStorage.setItem('uid', 'test-user');
  localStorage.setItem('prodottiCache', '[]');
  localStorage.setItem('prodottiUpdatedAt', '1');
  getDocsFromCache.mockResolvedValue([{
    id: 'item',
    data: () => ({
      nomeC: 'Cliente',
      dataC: '07-12-2026',
      prodottoC: 'Shampoo',
      qtProdotto: 2,
      prezzoUniProd: '6.50',
      prezzoTotProd: '13.00',
      flagTinte: false,
    }),
  }]);
  useReactToPrint.mockReturnValue(jest.fn());
});

async function openNote() {
  render(
    <MemoryRouter>
      <Nota notaId="ddt" nomeCli="Cliente" dataNotaC="07-12-2026" completa={1} debit="0" debTo="0" />
    </MemoryRouter>
  );
  expect(await screen.findByText(/€\s*6,50/)).toBeInTheDocument();
}

function expectPrintableNote(content) {
  const note = within(content);
  expect(content).toContainElement(note.getByText('Via Madonnelle, 1'));
  expect(content).toContainElement(note.getByText('80020 Crispano (NA)'));
  expect(note.queryByText('Prezzo Uni')).toBeNull();
  expect(note.queryByText(/€\s*6,50/)).toBeNull();
  expect(content).toContainElement(note.getByText(/€\s*13,00/));
}

test.each(['A4', 'A5'])('prints the DDT without unit prices on %s', async (format) => {
  localStorage.setItem('printPaperFormat', format);
  const print = jest.fn();
  useReactToPrint.mockImplementation((options) => () => {
    print(options.content().cloneNode(true));
    options.onAfterPrint();
  });
  await openNote();
  fireEvent.click(screen.getByRole('button', { name: 'Stampa' }));
  expect(print).toHaveBeenCalledTimes(1);
  expectPrintableNote(print.mock.calls[0][0]);
  expect(useReactToPrint.mock.lastCall[0].pageStyle).toContain(`size: ${format} portrait`);
  expect(screen.getByText(/€\s*6,50/)).toBeInTheDocument();
});

test('hides unit prices before taking the PDF snapshot', async () => {
  let snapshot;
  html2canvas.mockImplementation((content) => {
    snapshot = content.cloneNode(true);
    return Promise.resolve({ toDataURL: () => 'data:image/png;base64,' });
  });
  navigator.canShare = () => true;
  navigator.share = jest.fn().mockResolvedValue();
  try {
    await openNote();
    fireEvent.click(screen.getByRole('button', { name: 'Condividi come PDF' }));
    expect(html2canvas).toHaveBeenCalledTimes(1);
    expectPrintableNote(snapshot);
    expect(await screen.findByText(/€\s*6,50/)).toBeInTheDocument();
    expect(navigator.share).toHaveBeenCalledWith(expect.objectContaining({ files: [expect.any(File)] }));
  } finally {
    delete navigator.canShare;
    delete navigator.share;
  }
});
