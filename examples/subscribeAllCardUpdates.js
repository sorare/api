const { ActionCable } = require('@sorare/actioncable');

const cable = new ActionCable({
  headers: {
    // 'Authorization': `Bearer <YourJWTorOAuthToken>`,
    // 'APIKEY': '<YourOptionalAPIKey>'
  }
});

cable.subscribe('anyCardWasUpdated(rarities: [limited, rare, super_rare, unique]) { card { slug } eventType }', {
  connected() {
    console.log("connected");
  },

  disconnected(error) {
    console.log("disconnected", error);
  },

  rejected(error) {
    console.log("rejected", error);
  },

  received(data) {
    if (data?.result?.errors?.length > 0) {
      console.log('error', data?.result?.errors);
      return;
    }
    const anyCardWasUpdated = data?.result?.data?.anyCardWasUpdated;
    if (!anyCardWasUpdated) {
      return;
    }
    const { card, eventType } = anyCardWasUpdated;
    console.log('a card was updated', card.slug, eventType);
  }
});

cable.subscribe('tokenAuctionWasUpdated { id }', {
  received(data) {
    const tokenAuctionWasUpdated = data?.result?.data?.tokenAuctionWasUpdated;
    if (!tokenAuctionWasUpdated) {
      return;
    }
    const { id } = tokenAuctionWasUpdated;
    console.log('an auction was updated', id);
  }
});
