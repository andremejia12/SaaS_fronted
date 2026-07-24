import { useState, useEffect } from 'react';
import { getDepartamentos, getProvinciasPorDepartamento, getDistritosPorProvincia } from '../services/catalogosService';

export default function UbicacionSelect({ value, onChange, disabled }) {
  const [departamentos, setDepartamentos] = useState([]);
  const [provincias, setProvincias] = useState([]);
  const [distritos, setDistritos] = useState([]);

  const { id_departamento, id_provincia, id_distrito } = value;

  useEffect(() => { getDepartamentos().then(setDepartamentos); }, []);

  useEffect(() => {
    if (!id_departamento) { setProvincias([]); return; }
    getProvinciasPorDepartamento(id_departamento).then(setProvincias);
  }, [id_departamento]);

  useEffect(() => {
    if (!id_provincia) { setDistritos([]); return; }
    getDistritosPorProvincia(id_provincia).then(setDistritos);
  }, [id_provincia]);

  return (
    <div className="empresa-form-row">
      <div className="empresa-form-group">
        <label>Departamento</label>
        <select value={id_departamento} disabled={disabled}
          onChange={(e) => onChange({ id_departamento: e.target.value, id_provincia: '', id_distrito: '' })}>
          <option value="">Selecciona</option>
          {departamentos.map((d) => (
            <option key={d.id_departamento} value={d.id_departamento}>{d.nombre_departamento}</option>
          ))}
        </select>
      </div>
      <div className="empresa-form-group">
        <label>Provincia</label>
        <select value={id_provincia} disabled={disabled || !id_departamento}
          onChange={(e) => onChange({ id_departamento, id_provincia: e.target.value, id_distrito: '' })}>
          <option value="">Selecciona</option>
          {provincias.map((p) => (
            <option key={p.id_provincia} value={p.id_provincia}>{p.nombre_provincia}</option>
          ))}
        </select>
      </div>
      <div className="empresa-form-group">
        <label>Distrito</label>
        <select value={id_distrito} disabled={disabled || !id_provincia}
          onChange={(e) => onChange({ id_departamento, id_provincia, id_distrito: e.target.value })}>
          <option value="">Selecciona</option>
          {distritos.map((d) => (
            <option key={d.id_distrito} value={d.id_distrito}>{d.nombre_distrito}</option>
          ))}
        </select>
      </div>
    </div>
  );
}