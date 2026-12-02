(function(root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.DiningSeating = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function() {
  const solution = Object.freeze({
    1:'nellie', 2:'edmund', 3:'barnaby', 4:'basil', 5:'arabella',
    6:'otto', 7:'percy', 8:'scarlet', 9:'beatrice', 10:'pip'
  });

  class SeatingState {
    constructor(answerKey = solution) {
      this.answerKey = answerKey;
      this.seats = {};
      this.guestSeat = {};
    }

    placeGuest(guestId, seatNum) {
      seatNum = Number(seatNum);
      const current = this.seats[seatNum] || null;
      const fromSeat = this.guestSeat[guestId] || null;
      if (current === guestId) return false;

      if (fromSeat) {
        if (current) {
          this.seats[fromSeat] = current;
          this.guestSeat[current] = Number(fromSeat);
        } else {
          delete this.seats[fromSeat];
        }
      } else if (current) {
        delete this.guestSeat[current];
      }

      this.seats[seatNum] = guestId;
      this.guestSeat[guestId] = seatNum;
      return true;
    }

    isFull() {
      return Object.keys(this.seats).length === 10;
    }

    isCorrect() {
      return Object.entries(this.answerKey).every(([seat, guest]) => this.seats[seat] === guest);
    }
  }

  return { SeatingState, solution };
});
