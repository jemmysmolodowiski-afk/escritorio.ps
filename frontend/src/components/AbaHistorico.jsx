import { CardDemanda } from './CardDemanda';

export function AbaHistorico({
  demandas, equipe, mapaNomes,
  fResp, setFResp, fStatus, setFStatus,
  fTipoData, setFTipoData, fValorData, setFValorData,
  alternar, podeEditar, abrirEditar, podeExcluir, excluir
}) {
  return (
    <div>
      <h2 style={{ fontSize: '1.35rem', marginBottom: '1rem' }}>Histórico de Demandas</h2>
      <div className="card" style={{ marginBottom: '1.25rem', display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'flex-end' }}>
        <div>
          <label style={labelCss}>Responsável</label>
          <select value={fResp} onChange={(e) => setFResp(e.target.value)} style={inputCss}>
            <option value="">Todos</option>
            {equipe.map((m) => <option key={m.id} value={m.id}>{m.nome}</option>)}
          </select>
        </div>
        <div>
          <label style={labelCss}>Status</label>
          <select value={fStatus} onChange={(e) => setFStatus(e.target.value)} style={inputCss}>
            <option value="">Todos</option>
            <option value="PENDENTE">Pendente</option>
            <option value="ATRASADA">Atrasada</option>
            <option value="CONCLUIDA">Concluída</option>
          </select>
        </div>
        <div>
          <label style={labelCss}>Período</label>
          <select value={fTipoData} onChange={(e) => { setFTipoData(e.target.value); setFValorData(''); }} style={inputCss}>
            <option value="dia">Por Dia</option>
            <option value="mes">Por Mês</option>
            <option value="ano">Por Ano</option>
          </select>
        </div>
        <div>
          <label style={labelCss}>Data</label>
          {fTipoData === 'dia' && <input type="date" value={fValorData} onChange={(e) => setFValorData(e.target.value)} style={inputCss} />}
          {fTipoData === 'mes' && <input type="month" value={fValorData} onChange={(e) => setFValorData(e.target.value)} style={inputCss} />}
          {fTipoData === 'ano' && <input type="number" placeholder="Ex: 2026" value={fValorData} onChange={(e) => setFValorData(e.target.value)} style={{ ...inputCss, width: '110px' }} />}
        </div>
        <button type="button" onClick={() => { setFResp(''); setFStatus(''); setFValorData(''); }} style={{ backgroundColor: 'var(--marrom-galho)', color: '#fff', padding: '0.55rem 1rem' }}>
          Limpar Filtros
        </button>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        {demandas.map((d) => (
          <CardDemanda key={d.id} demanda={d} responsavelNome={mapaNomes[d.responsavelId] || `#${d.responsavelId}`} onToggle={() => alternar(d.id)} onEditar={podeEditar ? () => abrirEditar(d) : null} onExcluir={podeExcluir ? () => excluir(d.id) : null} />
        ))}
      </div>
    </div>
  );
}

const inputCss = { width: '100%', padding: '0.55rem 0.75rem', borderRadius: '6px', border: '1px solid rgba(122, 106, 99, 0.4)', backgroundColor: '#fff', color: 'var(--preto-grafite)', fontSize: '0.9rem' };
const labelCss = { display: 'block', fontSize: '0.8rem', fontWeight: 600, color: 'var(--marrom-galho)', marginBottom: '0.25rem' };
