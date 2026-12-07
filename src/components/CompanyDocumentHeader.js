import React from 'react';

export default function CompanyDocumentHeader() {
  return (
    <div className='col colNotaSini' style={{ textAlign: 'left', padding: 0 }}>
      <h6 style={{ fontSize: '9px' }}>MITTENTE: Ditta, Domicilio o Residenza, Codice Fiscale, Partita IVA</h6>
      <h5 style={{ marginBottom: 0, marginTop: '10px' }}>
        LIGUORI <span style={{ fontSize: '0.6em', marginRight: '10px' }}>s.r.l</span> <span style={{ fontSize: '0.6em' }}>u.p.</span>
      </h5>
      <h5 className='sinistraNota'>Sede legale:</h5>
      <h5 className='sinistraNota'>Via Madonnelle, 1</h5>
      <h5 className='sinistraNota'>80020 Crispano (NA)</h5>
      <h5 className='sinistraNota'>Cod.Fisc. e Partita IVA n.08319431212</h5>
      <h6 className='sinistraNota6'>R.I. 08319431212</h6>
      <h6 className='sinistraNota6'>R.E.A. NA 948532</h6>
      <h6 className='sinistraNota6' style={{ marginBottom: '5px' }}>Cap.Soc. €10.000,00 I.V.</h6>
    </div>
  );
}
