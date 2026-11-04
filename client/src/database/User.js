import Base from "./Base";
import axios from "axios";

export default class User extends Base {
  constructor() {
    super();
  }

  getLink() {
    return `users`;
  }

  create(data) {
    return axios.post(`${this.getLink()}`, data);
  }

  update({ id, data }) {
    return axios.patch(`${this.getLink()}/${id}`, data);
  }

  updateGuest(data) {
    return axios.patch(`${this.getLink()}/guest`, data);
  }

  remove(id) {
    return axios.delete(`${this.getLink()}/${id}`);
  }

  getLevelAccessList() {
    return [
      { id: "admin", name: "Admin" },
      { id: "register", name: "Registrador" },
    ];
  }
}
