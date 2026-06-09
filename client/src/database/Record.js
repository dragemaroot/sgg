import Base from './Base';

export default class Record extends Base {
  constructor() {
    super();
  }

  getLink() {
    return `records`;
  }

  getStatusList() {
    return [
      { id: 'pendiente', name: 'Pendiente', color: "#fcfc8c" },
      { id: 'confirmado', name: 'Confirmado', color: "#67e26c" },
      { id: 'anulado', name: 'Anulado', color: "#bbbbbb" },
    ]
  }
}
