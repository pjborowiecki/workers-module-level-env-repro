import process from 'node:process';

const atLoad = process.env.GREETING;

export default {
  fetch() {
    return Response.json({ atLoad: atLoad ?? 'undefined', inRequest: process.env.GREETING ?? 'undefined' });
  },
};
