import Base from './Base';

export default class Book extends Base {
  constructor() {
    super();
  }

  getLink() {
    return `books`;
  }
}
