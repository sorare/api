const { GraphQLClient, gql } = require("graphql-request");

const ListLast10EnglishAuctions = gql`
  query ListLast10EnglishAuctions {
    tokens {
      liveAuctions(last: 10) {
        nodes {
          id
          currentPrice
          endDate
          bestBid {
            amounts {
              wei
            }
            userBidder {
              nickname
            }
          }
          minNextBid
          anyCards {
            slug
            name
            rarityTyped
          }
        }
      }
    }
  }
`;

async function main() {
  const graphQLClient = new GraphQLClient("https://api.sorare.com/graphql", {
    headers: {
      // 'Authorization': `Bearer <YourJWTorOAuthToken>`,
      // 'APIKEY': '<YourOptionalAPIKey>'
    },
  });

  const data = await graphQLClient.request(ListLast10EnglishAuctions);
  data["tokens"]["liveAuctions"]["nodes"].forEach((auction) => {
    console.log(auction);
  });
}

main().catch((error) => console.error(error));
