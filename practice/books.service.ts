// Angular practice snippet — handle loading / error+Retry / empty / success separately.
export interface Book { id:number; title:string; author:string; genre:string; }
export const booksUrl = '/api/books'; // GET list: empty = 200 [], never 404
