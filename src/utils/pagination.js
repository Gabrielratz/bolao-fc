export function getPagination(page = 1, limit = 10) {
    const currentPage = parseInt(page) || 1
    const pageSize = parseInt(limit) || 10

    const offset = (currentPage - 1) * pageSize

    return {
        currentPage,
        pageSize,
        offset,
        limit: pageSize
    }
}

export function getPagingData(count, rows, page, limit) {
    const totalItems = count
    const currentPage = parseInt(page) || 1
    const pageSize = limit
    const totalPages = Math.ceil(totalItems / pageSize)

    return {
        totalItems,
        totalPages,
        currentPage,
        pageSize,
        data: rows
    }
}