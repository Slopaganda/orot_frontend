// 서버 에러 코드와, 사람에게 보여 줄 실패 문구
export const errorCode = (error) => error?.response?.data?.code

export const errorMessage = (error, fallback) => (errorCode(error) ? error.response.data.message : fallback)
