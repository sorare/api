const { gql } = require('graphql-request');
const { signAuthorizationRequest } = require('@sorare/crypto');

const authorizationRequestFragment = gql`
  fragment AuthorizationRequestFragment on AuthorizationRequest {
    fingerprint
    request {
      __typename
      ... on StarkexLimitOrderAuthorizationRequest {
        vaultIdSell
        vaultIdBuy
        amountSell
        amountBuy
        tokenSell
        tokenBuy
        nonce
        expirationTimestamp
        feeInfo {
          feeLimit
          tokenId
          sourceVaultId
        }
      }
      ... on StarkexTransferAuthorizationRequest {
        amount
        condition
        expirationTimestamp
        feeInfoUser {
          feeLimit
          sourceVaultId
          tokenId
        }
        nonce
        receiverPublicKey
        receiverVaultId
        senderVaultId
        token
      }
      ... on MangopayWalletTransferAuthorizationRequest {
        nonce
        fiatAmount: amount
        currency
        operationHash
        mangopayWalletId
      }
    }
  }
`;

// `amount` is aliased to `fiatAmount` in the fragment because it is an Int on
// Mangopay requests and a CryptocurrencyAmount on StarkEx transfers, and GraphQL
// rejects a selection where the same field name returns conflicting types.
const toSignable = authorizationRequest =>
  authorizationRequest.__typename ===
  'MangopayWalletTransferAuthorizationRequest'
    ? { ...authorizationRequest, amount: authorizationRequest.fiatAmount }
    : authorizationRequest;

const buildApproval = (privateKey, fingerprint, authorizationRequest) => {
  const signature = signAuthorizationRequest(
    privateKey,
    toSignable(authorizationRequest)
  );
  if (
    authorizationRequest.__typename == 'StarkexTransferAuthorizationRequest'
  ) {
    return {
      fingerprint,
      starkexTransferApproval: {
        nonce: authorizationRequest.nonce,
        expirationTimestamp: authorizationRequest.expirationTimestamp,
        signature,
      },
    };
  }
  if (
    authorizationRequest.__typename == 'StarkexLimitOrderAuthorizationRequest'
  ) {
    return {
      fingerprint,
      starkexLimitOrderApproval: {
        nonce: authorizationRequest.nonce,
        expirationTimestamp: authorizationRequest.expirationTimestamp,
        signature,
      },
    };
  }
  if (
    authorizationRequest.__typename ==
    'MangopayWalletTransferAuthorizationRequest'
  ) {
    return {
      fingerprint,
      mangopayWalletTransferApproval: {
        nonce: authorizationRequest.nonce,
        signature,
      },
    };
  }

  throw new Error('Unknown authorization request type');
};

const buildApprovals = (privateKey, authorizations) => {
  return authorizations.map(authorization =>
    buildApproval(privateKey, authorization.fingerprint, authorization.request)
  );
};

module.exports = { authorizationRequestFragment, buildApprovals };
