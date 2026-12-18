import '@tanstack/react-table'

declare module '@tanstack/react-table' {
    interface TableMeta<
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        TFeatures extends TableFeatures,
        TData
    > {
        abbreviateLocations?: boolean
        selectedProgrammeId?: number | null

        openProgrammeDetails?:
            (programme: TData) => void
    }
}